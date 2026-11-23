import Image from "next/image";
import Link from "next/link";
import styles from "./styles.module.css";
import type { SolplaceLogItem } from "../queries";

interface PlaceCardProps {
  item: SolplaceLogItem;
}

export default function PlaceCard({ item }: PlaceCardProps) {
  return (
    <Link href={`/solplace-logs/${item.id}`} className={styles.card}>
      <div className={styles.photo}>
        {item.image && (
          <Image
            src={item.image}
            alt={item.name}
            fill
            unoptimized
            sizes="50vw"
            className={styles.image}
          />
        )}
      </div>

      <div className={styles.name}>{item.name}</div>
      <div className={styles.description}>{item.description}</div>

      {item.address && (
        <div className={styles.address}>
          <Image
            src="/icons/location.png"
            alt=""
            width={10}
            height={10}
            className={styles.pin}
          />
          <span>{item.address}</span>
        </div>
      )}
    </Link>
  );
}