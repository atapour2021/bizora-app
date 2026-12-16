import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('business_profiles')
export class BusinessProfile {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ default: 'فروشگاه دیجی‌آرتا' })
  businessName!: string;

  @Column({ default: '021-88776655' })
  phone!: string;

  @Column({ default: 'info@digiarta.ir' })
  email!: string;

  @Column({ default: 'تهران، خیابان ولیعصر' })
  address!: string;
}
