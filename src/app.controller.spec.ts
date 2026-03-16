import { Test, TestingModule } from '@nestjs/testing';
import { AppController } from './app.controller';

describe('AppController', () => {
  let appController: AppController;

  beforeEach(async () => {
    const app: TestingModule = await Test.createTestingModule({
      controllers: [AppController],
    }).compile();

    appController = app.get<AppController>(AppController);
  });

  it('returns service health information', () => {
    expect(appController.getStatus()).toEqual({
      status: 'ok',
      service: 'context-preserving-ai-research-backend',
    });
  });
});
