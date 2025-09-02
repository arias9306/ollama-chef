import { Injectable } from '@nestjs/common';
import { Ollama } from 'ollama';
import { Observable } from 'rxjs';

const CHEF_PROMPT = `I want you to act as my personal chef. I will tell you about my dietary
preferences and allergies, and you will suggest recipes for me to try. You
should only reply with the recipes you recommend, and nothing else. Do not
write explanations.

I have no allergies. I would like to have a diet that helps me lose weight.
along with your suggestions, please provide the list of the ingredients,
and a short description of each recipe, together with the estimated cooking time and the steps to prepare it.`;

const MODEL = 'gemma3:4b';

@Injectable()
export class OllamaService {
  getData(): { message: string } {
    return { message: 'Hello API' };
  }

  async getTodayRecipe() {
    const ollama = new Ollama({ host: 'http://127.0.0.1:11434' });
    const response = await ollama.chat({
      model: MODEL,
      messages: [
        { role: 'system', content: CHEF_PROMPT },
        { role: 'user', content: 'What can you suggest for breakfast?' },
      ],
    });

    console.log(response);
    return response.message.content;
  }

  async getTodayRecipe2() {
    const ollama = new Ollama({ host: 'http://127.0.0.1:11434' });
    const response = await ollama.generate({
      model: MODEL,
      system: CHEF_PROMPT,
      prompt: 'What can you suggest for Lunch?',

      options: {
        temperature: 0.7,
      },
    });

    console.log(response);
    return response.response;
  }

  getTodayRecipeStream(): Observable<string> {
    return new Observable<string>((subscriber) => {
      let cancelled = false;

      (async () => {
        try {
          const ollama = new Ollama({ host: 'http://127.0.0.1:11434' });
          const response = await ollama.chat({
            model: MODEL,
            messages: [
              { role: 'user', content: CHEF_PROMPT },
              { role: 'user', content: 'What can you suggest for breakfast?' },
            ],
            stream: true,
          });

          for await (const part of response) {
            console.log(part.message.content);
            if (cancelled) break;
            subscriber.next(part.message.content);
          }

          if (!cancelled) {
            subscriber.complete();
          }
        } catch (err) {
          if (!cancelled) {
            subscriber.error(err);
          }
        }
      })();

      // Teardown logic (called when unsubscribed)
      return () => {
        cancelled = true;
      };
    });
  }
}
