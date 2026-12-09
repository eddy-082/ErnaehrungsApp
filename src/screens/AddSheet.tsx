import { ListIcon, ListRow, ListSection, Sheet } from '../components/ios';
import { useTheme } from '../theme';

type Props = { visible: boolean; onClose: () => void; onPlanShopping: () => void };

/** Öffnet sich über den Floating Button: Mahlzeiten, Gerichte oder den Einkauf planen. */
export function AddSheet({ visible, onClose, onPlanShopping }: Props) {
  const { colors } = useTheme();

  return (
    <Sheet visible={visible} onClose={onClose} title="Hinzufügen">
      <ListSection footer="Mahlzeit und Gericht hinzufügen folgen bald.">
        <ListRow title="Mahlzeit hinzufügen" onPress={onClose} leading={<ListIcon symbol="＋" color={colors.systemGreen} />} />
        <ListRow title="Gericht hinzufügen" onPress={onClose} leading={<ListIcon symbol="☰" color={colors.systemOrange} />} />
        <ListRow title="Einkauf planen" onPress={onPlanShopping} leading={<ListIcon symbol="€" color={colors.systemBlue} />} />
      </ListSection>
    </Sheet>
  );
}
