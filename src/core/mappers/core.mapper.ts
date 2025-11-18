export abstract class CoreMapper<Entity extends Object, DTO extends Object, CreateDTO extends Object>{
    abstract dtoToEntity(dto: CreateDTO): Partial<Entity>;
    abstract entityToDto(entity: Entity): DTO;
};