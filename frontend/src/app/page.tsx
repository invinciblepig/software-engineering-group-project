import Image from "next/image";
import styles from "./page.module.css";
import Link from "next/link";

export default function Home() {
  return (
    <div className={styles.page}>
      <main className={styles.main}>
        {/* goes to donation center dashboard to check if you are logged in and if not redirects to login page */}
        <Link href="/donationCenterDashboard">
        Donation Center Login
        </Link>
        <Link href="/donationCenterDashboard">
        Donation Center Dashboard
        </Link>
        <Link href="/loginOrganization">
        Organization Login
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
