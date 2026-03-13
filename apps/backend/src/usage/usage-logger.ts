interface HttpUsageEvent {
  method: string;
  route?: string;
  statusCode: number;
}

interface LoggerLike {
  info(payload: unknown, message?: string): void;
}

export class UsageLogger {
  constructor(private readonly logger: LoggerLike) {}

  recordHttpEvent(event: HttpUsageEvent) {
    this.logger.info(event, "http_usage_event");
  }
}
