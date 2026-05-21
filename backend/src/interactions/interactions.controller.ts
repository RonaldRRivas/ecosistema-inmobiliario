import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';
import { InteractionsService } from './interactions.service';
import { CreateInteractionDto } from './dto/interaction.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import type { UserContext } from '../auth/decorators/current-user.decorator';

@UseGuards(JwtAuthGuard)
@Controller('interactions')
export class InteractionsController {
  constructor(private readonly interactionsService: InteractionsService) {}

  @Post()
  create(@CurrentUser() user: UserContext, @Body() dto: CreateInteractionDto) {
    return this.interactionsService.create(user, dto);
  }

  @Get('client/:clientId')
  findByClient(
    @Param('clientId') clientId: string,
    @CurrentUser() user: UserContext,
  ) {
    return this.interactionsService.findByClient(clientId, user);
  }

  @Get('recent')
  findRecent(@CurrentUser() user: UserContext, @Query('limit') limit?: number) {
    return this.interactionsService.findRecent(user, limit);
  }
}
