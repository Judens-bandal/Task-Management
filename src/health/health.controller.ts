import { Controller, Get, Logger, UseInterceptors } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { ConfigService } from '@nestjs/config';
import { ApiBearerAuth } from '@nestjs/swagger';
import {
  HealthCheckService,
  HealthCheck,
  TypeOrmHealthIndicator,
} from '@nestjs/terminus';
import { SkipThrottle } from '@nestjs/throttler';
import { InjectDataSource } from '@nestjs/typeorm'; // ← add
import { DataSource } from 'typeorm'; // ← add
import { Public } from 'src/common/decorators/public.decorator';
import { HealthLoggingInterceptor } from 'src/common/permissions/db.logging';

@Controller('health')
@UseInterceptors(HealthLoggingInterceptor)
@ApiBearerAuth()
@SkipThrottle({ default: false })
export class HealthController {
  private readonly logger = new Logger(HealthController.name);

  private readonly TIME_ZONE = 'Asia/Manila';
  private lastRun: string | null = null;

  constructor(
    private health: HealthCheckService,
    private db: TypeOrmHealthIndicator,
    private configService: ConfigService,
    @InjectDataSource('main_repo') // ← add
    private dataSource: DataSource, // ← add
  ) {}

  @Get()
  @HealthCheck()
  @Public()
  check() {
    return this.health.check([
      () =>
        this.db.pingCheck(this.configService.get('DB_DATABASE') ?? 'System', {
          connection: this.dataSource,
        }),
    ]);
  }

  @Cron(CronExpression.EVERY_30_SECONDS)
  async logHealthStatus() {
    const result = await this.health.check([
      () =>
        this.db.pingCheck(this.configService.get('DB_DATABASE') ?? 'System', {
          connection: this.dataSource,
        }),
    ]);
    this.logger.log(`Health status: ${result.status}`);
  }

  // sv-SE formats as YYYY-MM-DD HH:mm:ss
  private readonly formatter = new Intl.DateTimeFormat('sv-SE', {
    timeZone: this.TIME_ZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  });

  private formatDate(date: Date): string {
    return this.formatter.format(date);
  }

  @Cron(CronExpression.EVERY_30_SECONDS)
  handleCron() {
    this.lastRun = this.formatDate(new Date());
    this.logger.debug(`Job status: ${JSON.stringify(this.getJobStatus())}`);
  }

  getJobStatus() {
    return {
      job: 'handleCron',
      interval: CronExpression.EVERY_30_SECONDS,
      lastRun: this.lastRun,
      timeZone: this.TIME_ZONE,
      environment: process.env.ENVIRONMENT,
    };
  }
}
