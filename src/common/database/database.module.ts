import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppConfig } from '../config/configuration';
import { Tasks } from '../entities/task.entity';
import { User } from '../entities/user.entity';
import { Project } from '../entities/project.entity';
import { ProjectMember } from '../entities/project.meber.entity';
import { DatabaseService } from './database.service';

const required = (key: string): string => {
  const value = AppConfig(key);

  if (value === undefined || value === null || value === '') {
    throw new Error(`Missing config: ${key}`);
  }

  return String(value);
};

@Module({
  imports: [
    TypeOrmModule.forRootAsync({
      name: 'main_repo',
      useFactory: () => ({
        type: 'mysql' as const,
        host: required('DB_HOST'),
        port: Number(required('DB_PORT')),
        username: required('DB_USERNAME'),
        password: required('DB_PASSWORD'),
        database: required('DB_DATABASE'),
        entities: [Tasks, User, Project, ProjectMember],
        autoLoadEntities: true,
        synchronize: false,
        timezone: 'Z',
      }),
    }),
  ],
  providers: [DatabaseService],
  exports: [DatabaseService],
})
export class DatabaseModule {}
