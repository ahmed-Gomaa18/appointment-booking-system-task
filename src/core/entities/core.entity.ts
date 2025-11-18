import { PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn, BeforeUpdate } from 'typeorm';
import {v7 as uuid} from 'uuid';

export abstract class CoreEntity {

    constructor() {
        this.id = uuid();
        this.createdAt = new Date();
    };

    @PrimaryGeneratedColumn('uuid')
    id: string;

    @CreateDateColumn({name: 'created_at'})
    createdAt: Date;

    @UpdateDateColumn({name: 'updated_at', nullable: true})
    updatedAt?: Date;


    @BeforeUpdate()
    updatedTimestamps(): void {
        this.updatedAt = new Date();
    };


};