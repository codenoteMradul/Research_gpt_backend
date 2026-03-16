import { Body, Controller, Post } from '@nestjs/common';
import { ExplainService } from './explain.service';
import { ExplainRequest } from './explain.types';

@Controller('explain')
export class ExplainController {
  constructor(private readonly explainService: ExplainService) {}

  @Post()
  explain(@Body() body: ExplainRequest) {
    return this.explainService.explainWord(body);
  }
}
