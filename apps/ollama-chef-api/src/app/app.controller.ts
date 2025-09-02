import { Controller, Get, Sse } from '@nestjs/common';
import { AppService } from './app.service';
import { OllamaService } from './ollama.service';

@Controller()
export class AppController {
  constructor(
    private readonly appService: AppService,
    private readonly ollamaService: OllamaService
  ) {}

  @Get()
  getData() {
    return this.appService.getData();
  }

  @Get('recipe')
  getRecipe() {
    return this.ollamaService.getTodayRecipe2();
  }

  @Sse('sse')
  getRecipeSSE() {
    return this.ollamaService.getTodayRecipeStream();
  }
}
