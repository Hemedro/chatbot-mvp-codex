export abstract class BaseRepository<TEntity> {
  abstract findById(id: string): Promise<TEntity | null>;
  abstract insert(entity: TEntity): Promise<TEntity>;
}
