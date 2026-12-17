import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('ai_usage_logs')
export class AiUsageLog {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column()
  userId!: string;

  @Column()
  module!: 'assistant' | 'content_studio' | 'ocr' | 'analytics';

  @Column({ default: 'rule-based' })
  provider!: 'ai' | 'rule-based' | 'fallback';

  @Column({ type: 'integer', default: 0 })
  totalTokens!: number;

  @Column({ default: false })
  isImage!: boolean;

  @CreateDateColumn()
  createdAt!: Date;
}
