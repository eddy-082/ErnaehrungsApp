import { ListIcon, ListRow, ListSection, Sheet } from '../components/ios';
import { useTheme } from '../theme';

type Props = { visible: boolean; onClose: () => void };

/** Öffnet sich über den Floating Button: Mahlzeiten, Gerichte oder die Woche planen. */
export function AddSheet({ visible, onClose }: Props) {
  const { colors } = useTheme();

  return (
    <Sheet visible={visible} onClose={onClose} title="Hinzufügen">
      <ListSection footer="Diese Funktionen folgen bald.">
        <ListRow title="Mahlzeit hinzufügen" onPress={onClose} leading={<ListIcon symbol="＋" color={colors.systemGreen} />} />
        <ListRow title="Gericht hinzufügen" onPress={onClose} leading={<ListIcon symbol="☰" color={colors.systemOrange} />} />
        <ListRow title="Woche planen" onPress={onClose} leading={<ListIcon symbol="▦" color={colors.systemBlue} />} />
      </ListSection>
    </Sheet>
  );
}
