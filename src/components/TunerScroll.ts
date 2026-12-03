import { createContext, ElementRef } from "react";
import { View } from "react-native";

export const TunerScroll = createContext<(node: ElementRef<typeof View>) => void>(() => {});
