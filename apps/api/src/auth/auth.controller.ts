import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Req,
  Res,
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiConflictResponse,
  ApiCookieAuth,
  ApiCreatedResponse,
  ApiForbiddenResponse,
  ApiHeader,
  ApiNoContentResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiTooManyRequestsResponse,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { Request, Response } from 'express';
import { AuthService } from './auth.service';
import { CsrfService } from './csrf.service';
import { Public, SkipCsrf } from './decorators/auth.decorators';
import { CurrentUser } from './decorators/current-user.decorator';
import {
  CsrfResponseDto,
  SafeUserResponseDto,
} from './dto/auth-response.dto';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { AuthenticatedUser, SessionService } from './session.service';

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly sessionService: SessionService,
    private readonly csrfService: CsrfService,
  ) {}

  @Public()
  @SkipCsrf()
  @Post('register')
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  @ApiOperation({ summary: 'Register a new USER account' })
  @ApiHeader({
    name: 'Origin',
    required: true,
    description: 'Allowed browser origin matching APP_ORIGIN',
  })
  @ApiCreatedResponse({ type: SafeUserResponseDto })
  @ApiBadRequestResponse({ description: 'Validation error' })
  @ApiConflictResponse({ description: 'Email already registered' })
  @ApiForbiddenResponse({ description: 'Origin not allowed' })
  @ApiTooManyRequestsResponse({ description: 'Rate limit exceeded' })
  async register(@Body() dto: RegisterDto): Promise<SafeUserResponseDto> {
    return this.authService.register(dto);
  }

  @Public()
  @SkipCsrf()
  @Post('login')
  @HttpCode(HttpStatus.OK)
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  @ApiOperation({ summary: 'Log in and establish HttpOnly session cookie' })
  @ApiHeader({
    name: 'Origin',
    required: true,
    description: 'Allowed browser origin matching APP_ORIGIN',
  })
  @ApiOkResponse({ type: SafeUserResponseDto })
  @ApiUnauthorizedResponse({ description: 'Invalid credentials' })
  @ApiForbiddenResponse({ description: 'Origin not allowed' })
  @ApiTooManyRequestsResponse({ description: 'Rate limit exceeded' })
  async login(
    @Body() dto: LoginDto,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ): Promise<SafeUserResponseDto> {
    const cookieName = this.sessionService.getCookieName();
    const cookies = req.cookies as Record<string, string> | undefined;
    const existingToken = cookies?.[cookieName];

    const { user, rawToken } = await this.authService.login(dto, existingToken);
    res.cookie(cookieName, rawToken, this.sessionService.getCookieOptions());
    res.setHeader('Cache-Control', 'no-store');
    return user;
  }

  @Get('me')
  @ApiCookieAuth()
  @ApiOperation({ summary: 'Get current authenticated user profile' })
  @ApiOkResponse({ type: SafeUserResponseDto })
  @ApiUnauthorizedResponse({ description: 'Authentication required' })
  getMe(@CurrentUser() user: AuthenticatedUser): SafeUserResponseDto {
    return {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      createdAt: user.createdAt,
    };
  }

  @Get('csrf')
  @ApiCookieAuth()
  @ApiOperation({ summary: 'Get session-bound CSRF token' })
  @ApiOkResponse({ type: CsrfResponseDto })
  @ApiUnauthorizedResponse({ description: 'Authentication required' })
  getCsrf(@CurrentUser() user: AuthenticatedUser): CsrfResponseDto {
    return {
      csrfToken: this.csrfService.generateToken(user.sessionId),
    };
  }

  @Post('logout')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiCookieAuth()
  @ApiOperation({ summary: 'Revoke current session and clear cookie' })
  @ApiHeader({
    name: 'Origin',
    required: true,
    description: 'Allowed browser origin matching APP_ORIGIN',
  })
  @ApiHeader({
    name: 'X-CSRF-Token',
    required: true,
    description: 'Session-bound CSRF token from GET /auth/csrf',
  })
  @ApiNoContentResponse({ description: 'Logged out' })
  @ApiUnauthorizedResponse({ description: 'Authentication required' })
  @ApiForbiddenResponse({ description: 'Origin or CSRF validation failed' })
  async logout(
    @CurrentUser() user: AuthenticatedUser,
    @Res({ passthrough: true }) res: Response,
  ): Promise<void> {
    await this.authService.logout(user.sessionId);
    res.clearCookie(
      this.sessionService.getCookieName(),
      this.sessionService.getClearCookieOptions(),
    );
  }
}
