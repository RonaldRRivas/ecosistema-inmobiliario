import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ProspectsService } from './prospects.service';
import { CreateProspectDto, UpdateProspectDto } from './dto/prospect.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import type { UserContext } from '../auth/decorators/current-user.decorator';

@UseGuards(JwtAuthGuard)
@Controller('prospects')
export class ProspectsController {
  constructor(private readonly prospectsService: ProspectsService) {}

  @Post()
  create(@CurrentUser() user: UserContext, @Body() dto: CreateProspectDto) {
    return this.prospectsService.create(user, dto);
  }

  @Get()
  findAll(@CurrentUser() user: UserContext, @Query() query: any) {
    return this.prospectsService.findAll(user, query);
  }

  @Get('pipeline')
  findByStage(@CurrentUser() user: UserContext) {
    return this.prospectsService.findByStage(user);
  }

  @Put(':id')
  update(
    @Param('id') id: string,
    @CurrentUser() user: UserContext,
    @Body() dto: UpdateProspectDto,
  ) {
    return this.prospectsService.update(id, user, dto);
  }

  @Delete(':id')
  remove(@Param('id') id: string, @CurrentUser() user: UserContext) {
    return this.prospectsService.remove(id, user);
  }
}
