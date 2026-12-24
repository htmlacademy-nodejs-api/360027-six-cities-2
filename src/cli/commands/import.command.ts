import { randomBytes } from 'node:crypto';
import chalk from 'chalk';
import { config } from 'dotenv';
import { DatabaseClient, getMongoURI } from '../../shared/libs/database-client/index.js';
import { TSVFileReader } from '../../shared/libs/file-reader/index.js';
import { UserService } from '../../shared/modules/user/index.js';
import { OfferService } from '../../shared/modules/offer/index.js';
import { Offer } from '../../shared/types/index.js';
import { Command } from './command.interface.js';

const PARAMETER_COUNT = 8;
const PASSWORD_BYTES = 6;

function getDatabaseParameters(): string[] {
  const { error } = config();
  if (error && (!('code' in error) || error.code !== 'ENOENT')) {
    throw new Error('Cannot read .env file');
  }

  const { DB_USER, DB_PASSWORD, DB_HOST, DB_PORT, DB_NAME, SALT } = process.env;
  return [DB_USER ?? '', DB_PASSWORD ?? '', DB_HOST ?? '', DB_PORT ?? '', DB_NAME ?? '', SALT ?? ''];
}

export class ImportCommand implements Command {
  constructor(
    private readonly databaseClient: DatabaseClient,
    private readonly userService: UserService,
    private readonly offerService: OfferService,
  ) {}

  public getName(): string {
    return '--import';
  }

  private async saveOffer(offer: Offer, salt: string, password?: string): Promise<void> {
    const { author, ...offerData } = offer;
    const user = await this.userService.findOrCreate({ ...author, password: password ?? randomBytes(PASSWORD_BYTES).toString('hex') }, salt);
    await this.offerService.create({ ...offerData, author: user.id });
  }

  public async execute(...parameters: string[]): Promise<void> {
    if (parameters.length !== 1 && parameters.length !== PARAMETER_COUNT) {
      throw new Error('Укажите параметры: --import <path> или --import <path> <login> <password> <host> <port> <dbname> <salt> <user-password>');
    }

    const importParameters = parameters.length === 1 ? [parameters[0], ...getDatabaseParameters()] : parameters;
    const [filename, login, password, host, port, databaseName, salt, userPassword] = importParameters;

    if (importParameters.some((parameter) => !parameter.trim()) || !/^\d+$/.test(port)) {
      throw new Error('Некорректные параметры импорта. Проверьте аргументы команды или настройки MongoDB и SALT в .env');
    }

    const uri = getMongoURI(login, password, host, Number(port), databaseName);
    const fileReader = new TSVFileReader(filename);
    let importedCount = 0;

    await this.databaseClient.connect(uri);

    try {
      for await (const offer of fileReader.read()) {
        await this.saveOffer(offer, salt, userPassword);
        importedCount++;
      }
    } catch {
      throw new Error(`Не удалось завершить импорт. Сохранено предложений: ${importedCount}`);
    } finally {
      await this.databaseClient.disconnect();
    }

    console.info(chalk.green(`Импортировано предложений: ${importedCount}`));
  }
}
