import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Put,
  Delete,
  UseGuards,
  Query,
} from '@nestjs/common';
import { TasksService } from './tasks.service';
import { CreateTaskDto, UpdateTaskDto } from './dto/task.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import type { UserContext } from '../auth/decorators/current-user.decorator';

@Controller('tasks')
@UseGuards(JwtAuthGuard)
export class TasksController {
  constructor(private readonly tasksService: TasksService) {}

  @Post()
  create(
    @CurrentUser() user: UserContext,
    @Body() createTaskDto: CreateTaskDto,
  ) {
    return this.tasksService.create(user, createTaskDto);
  }

  @Get()
  findAll(@CurrentUser() user: UserContext, @Query() query: any) {
    return this.tasksService.findAll(user, query);
  }

  @Get('due-today')
  getDueTasksToday(@CurrentUser() user: UserContext) {
    return this.tasksService.getDueTasksToday(user);
  }

  @Get('overdue')
  getOverdueTasks(@CurrentUser() user: UserContext) {
    return this.tasksService.getOverdueTasks(user);
  }

  @Get(':id')
  findOne(@CurrentUser() user: UserContext, @Param('id') id: string) {
    return this.tasksService.findOne(id, user);
  }

  @Put(':id')
  update(
    @CurrentUser() user: UserContext,
    @Param('id') id: string,
    @Body() updateTaskDto: UpdateTaskDto,
  ) {
    return this.tasksService.update(id, user, updateTaskDto);
  }

  @Put(':id/complete')
  completeTask(@CurrentUser() user: UserContext, @Param('id') id: string) {
    return this.tasksService.completeTask(id, user);
  }

  @Delete(':id')
  remove(@CurrentUser() user: UserContext, @Param('id') id: string) {
    return this.tasksService.remove(id, user);
  }
}
