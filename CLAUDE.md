# ScanYourCloth - React Native App

## React Native Best Practices

This project uses the React Native skills pack. Always follow the guidelines in `.claude/skills/AGENTS.md` when writing code.

Key rules to always apply:
- Use **FlashList** (not FlatList) for all lists — see `rules/list-performance-virtualize.md`
- Animate only **transform** and **opacity** — see `rules/animation-gpu-properties.md`
- Use **Pressable** over TouchableOpacity — see `rules/ui-pressable.md`
- Use **StyleSheet.create** for all styles — see `rules/ui-styling.md`
- Use **native stack navigators** — see `rules/navigation-native-navigators.md`
- Wrap all text in **Text components** — see `rules/rendering-text-in-text-component.md`
- Avoid falsy `&&` in JSX — see `rules/rendering-no-falsy-and.md`
- Memoize list item components — see `rules/list-performance-item-memo.md`

## Project Structure

- `src/screens/` - App screens
- `src/components/` - Reusable components
- `src/navigation/` - Navigation setup
- `src/services/` - API calls
- `src/assets/` - Images, fonts

## Full Rules Reference
See `.claude/skills/AGENTS.md` for the complete guide.
