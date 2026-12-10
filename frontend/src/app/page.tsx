import Image from "next/image";
import styles from "./page.module.css";
import Link from "next/link";

export default function Home() {
  return (
    <div className={styles.page}>
      <main className={styles.main}>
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
