import { Module } from '@nestjs/common';
import { PropertyInterestController } from './property-interest.controller';
import { PropertyInterestService } from './property-interest.service';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [PropertyInterestController],
  providers: [PropertyInterestService],
  exports: [PropertyInterestService],
})
export class PropertyInterestModule {}
