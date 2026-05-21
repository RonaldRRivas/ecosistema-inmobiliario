import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Put,
  Delete,
  Query,
  UseGuards,
} from '@nestjs/common';
import { MessageTemplateService } from './message-template.service';
import {
  CreateMessageTemplateDto,
  UpdateMessageTemplateDto,
} from './dto/message-template.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import type { UserContext } from '../auth/decorators/current-user.decorator';

@Controller('message-templates')
@UseGuards(JwtAuthGuard)
export class MessageTemplateController {
  constructor(
    private readonly messageTemplateService: MessageTemplateService,
  ) {}

  @Post()
  @Roles('ADMIN')
  create(
    @CurrentUser() user: UserContext,
    @Body() createDto: CreateMessageTemplateDto,
  ) {
    return this.messageTemplateService.create(user, createDto);
  }

  @Get()
  findAll(@CurrentUser() user: UserContext, @Query() query: any) {
    return this.messageTemplateService.findAll(user, query);
  }

  @Get('by-channel/:channel')
  getTemplatesByChannel(
    @CurrentUser() user: UserContext,
    @Param('channel') channel: string,
  ) {
    return this.messageTemplateService.getTemplatesByChannel(user, channel);
  }

  @Get(':id')
  findOne(@CurrentUser() user: UserContext, @Param('id') id: string) {
    return this.messageTemplateService.findOne(user, id);
  }

  @Post(':id/interpolate')
  interpolateTemplate(
    @CurrentUser() user: UserContext,
    @Param('id') id: string,
    @Body() body: { variables: Record<string, string> },
  ) {
    return this.messageTemplateService.interpolateTemplate(
      user,
      id,
      body.variables,
    );
  }

  @Put(':id')
  @Roles('ADMIN')
  update(
    @CurrentUser() user: UserContext,
    @Param('id') id: string,
    @Body() updateDto: UpdateMessageTemplateDto,
  ) {
    return this.messageTemplateService.update(user, id, updateDto);
  }

  @Delete(':id')
  @Roles('ADMIN')
  remove(@CurrentUser() user: UserContext, @Param('id') id: string) {
    return this.messageTemplateService.remove(user, id);
  }
}
