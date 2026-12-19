import { isNativeApp } from "@/lib/native";
import WatchEmbed from "./WatchEmbed";
import WatchGate from "./WatchGate";

export default function WatchRoute() {
  return isNativeApp() ? <WatchGate /> : <WatchEmbed />;
}
