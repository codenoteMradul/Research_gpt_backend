import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import { ShareService } from './share.service';
import { CreateShareRequest } from './share.types';

@Controller('share')
export class ShareController {
  constructor(private readonly shareService: ShareService) {}

  @Post()
  createShare(@Body() body: CreateShareRequest) {
    return this.shareService.createShare(body);
  }

  @Get(':id')
  getShare(@Param('id') id: string) {
    return this.shareService.getShare(id);
  }
}
