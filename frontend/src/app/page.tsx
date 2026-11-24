import Image from "next/image";
import styles from "./page.module.css";
import Link from "next/link";

export default function Home() {
  return (
    <div className={styles.page}>
      <main className={styles.main}>
        {/* for now I just have my new page linked to a directory called donationCenterLogin with another page.tsx */}
        <Link href="/donationCenterLogin">
        Donation Center Login
        </Link>
        <Link href="/loginOrganization">
        Organization Login
        </Link>
        <Link href="/donationCenterDashboard">
        Donation Center Dashboard
        </Link>
        <Link href="/donorDashboard">
        Donor Dashboard
        </Link>

        <Link href="/organizationDashboard">
        Organization Dashboard
        </Link>
      </main>
    </div>
  );
}
