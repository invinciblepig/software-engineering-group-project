import Image from "next/image";
import styles from "./page.module.css";
import Link from "next/link";
import bigfloppatounge from './bigfloppatounge.png'

export default function Home() {
  return (
    <div className={styles.page}>
      <main className={styles.main}>
        <img src="/bigfloppatounge.png" alt="Logo" />
        <Link href="/donationCenterDashboard">
        Donation Center Dashboard
        </Link>
        <Link href="/organizationDashboard">
        Organization Dashboard
        </Link>
        <Link href="/donorDashboard">
        Donor Dashboard
        </Link>
      </main>
    </div>
  );
}
