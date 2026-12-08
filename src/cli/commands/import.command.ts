import { once } from 'node:events';
import chalk from 'chalk';
import { TSVFileReader } from '../../shared/libs/file-reader/index.js';
import { Command } from './command.interface.js';

export class ImportCommand implements Command {
  public getName(): string {
    return '--import';
  }

  public async execute(...parameters: string[]): Promise<void> {
    const [filename] = parameters;

    if (!filename) {
      console.error(chalk.red('Укажите путь к TSV-файлу: --import <path>'));
      return;
    }

    const fileReader = new TSVFileReader(filename);
    let importedCount = 0;

    try {
      for await (const offer of fileReader.read()) {
        console.info(offer);
        importedCount++;

        if (process.stdout.writableNeedDrain) {
          await once(process.stdout, 'drain');
        }
      }

      console.info(chalk.green(`Импортировано предложений: ${importedCount}`));
    } catch (err: unknown) {
      console.error(chalk.red(`Не удалось импортировать данные из файла ${filename}`));

      if (err instanceof Error) {
        console.error(chalk.red(err.message));
      }
    }
  }
}
