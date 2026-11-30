import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';

const TIME_ZONE = 'Asia/Manila';

@Injectable()
export class ScheduleService {
  private readonly logger = new Logger('ScheduleService');
  private lastRun: string | null = null;

  // sv-SE formats as YYYY-MM-DD HH:mm:ss
  private readonly formatter = new Intl.DateTimeFormat('sv-SE', {
    timeZone: TIME_ZONE,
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

  // @Cron(CronExpression.EVERY_30_SECONDS, { timeZone: TIME_ZONE })
  handleCron() {
    this.lastRun = this.formatDate(new Date());
    this.logger.debug(`Job status: ${JSON.stringify(this.getJobStatus())}`);
  }

  getJobStatus() {
    return {
      job: 'handleCron',
      interval: CronExpression.EVERY_30_SECONDS,
      lastRun: this.lastRun,
      timeZone: TIME_ZONE,
      environment: process.env.ENVIRONMENT,
    };
  }
}
