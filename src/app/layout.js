import "./globals.css";
import Navbar from "@/components/Navbar";

export const metadata = {
  title: "Gunaso - Citizen Grievance Portal",
  description: "A platform for citizens to report and track civic issues.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <Navbar />
        <main>{children}</main>
      </body>
    </html>
  );
}
