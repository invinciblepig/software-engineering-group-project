import Image from "next/image";
import styles from "./page.module.css";
import Link from "next/link";

export default function Home() {
  return (
    <div className={styles.page}>
      <main className={styles.main}>
        <Link href="/donationCenterLogin">
        Donation Center Login
        </Link>
      </main>
    </div>
  );
}
