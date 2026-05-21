import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Put,
  Delete,
  UseGuards,
  Request,
  Query,
} from '@nestjs/common';
import { PropertyInterestService } from './property-interest.service';
import {
  CreatePropertyInterestDto,
  UpdatePropertyInterestDto,
} from './dto/property-interest.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('property-interests')
@UseGuards(JwtAuthGuard)
export class PropertyInterestController {
  constructor(
    private readonly propertyInterestService: PropertyInterestService,
  ) {}

  @Post('client/:clientId')
  addInterest(
    @Request() req: any,
    @Param('clientId') clientId: string,
    @Body() createDto: CreatePropertyInterestDto,
  ) {
    return this.propertyInterestService.addInterest(
      req.user.id,
      clientId,
      createDto,
    );
  }

  @Get('client/:clientId')
  getClientInterests(
    @Request() req: any,
    @Param('clientId') clientId: string,
    @Query() query: any,
  ) {
    return this.propertyInterestService.getClientInterests(
      req.user.id,
      clientId,
      query,
    );
  }

  @Get('property/:propertyId')
  getPropertyInterests(
    @Request() req: any,
    @Param('propertyId') propertyId: string,
    @Query() query: any,
  ) {
    return this.propertyInterestService.getPropertyInterests(
      req.user.id,
      propertyId,
      query,
    );
  }

  @Get('top-by-interest')
  getTopPropertiesByInterest(
    @Request() req: any,
    @Query('limit') limit?: string,
  ) {
    return this.propertyInterestService.getTopPropertiesByInterest(
      req.user.id,
      limit ? parseInt(limit) : 10,
    );
  }

  @Put('client/:clientId/property/:propertyId')
  updateInterest(
    @Request() req: any,
    @Param('clientId') clientId: string,
    @Param('propertyId') propertyId: string,
    @Body() updateDto: UpdatePropertyInterestDto,
  ) {
    return this.propertyInterestService.updateInterest(
      req.user.id,
      clientId,
      propertyId,
      updateDto,
    );
  }

  @Delete('client/:clientId/property/:propertyId')
  removeInterest(
    @Request() req: any,
    @Param('clientId') clientId: string,
    @Param('propertyId') propertyId: string,
  ) {
    return this.propertyInterestService.removeInterest(
      req.user.id,
      clientId,
      propertyId,
    );
  }
}
