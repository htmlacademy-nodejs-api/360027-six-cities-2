import { createWriteStream } from 'node:fs';
import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import chalk from 'chalk';
import got from 'got';
import { TSVSeparator } from '../../shared/constants/tsv-separator.constant.js';
import { TSVOfferGenerator } from '../../shared/libs/offer-generator/index.js';
import { MockServerData } from '../../shared/types/index.js';
import { Command } from './command.interface.js';

function* generateRows(offerGenerator: TSVOfferGenerator, count: number): Generator<string> {
  for (let i = 0; i < count; i++) {
    yield `${offerGenerator.generate()}${TSVSeparator.Row}`;
  }
}

export class GenerateCommand implements Command {
  public getName(): string {
    return '--generate';
  }

  public async execute(...parameters: string[]): Promise<void> {
    const [count, filepath, url] = parameters;
    const offerCount = Number.parseInt(count, 10);

    if (Number.isNaN(offerCount) || offerCount <= 0 || !filepath || !url) {
      console.error(chalk.red('Укажите параметры: --generate <n> <path> <url>, где n — целое число больше нуля'));
      return;
    }

    try {
      const mockData = await got.get(url).json<MockServerData>();
      const offerGenerator = new TSVOfferGenerator(mockData);

      await pipeline(
        Readable.from(generateRows(offerGenerator, offerCount)),
        createWriteStream(filepath)
      );

      console.info(chalk.green(`Сгенерировано предложений: ${offerCount}. Файл: ${filepath}`));
    } catch (err: unknown) {
      console.error(chalk.red('Не удалось сгенерировать тестовые данные'));

      if (err instanceof Error) {
        console.error(chalk.red(err.message));
      }
    }
  }
}
