import { ScrollView, View } from 'react-native';
import { useAuth } from '../../lib/auth';
import { useProject } from '../../lib/project';
import { Container, Text, Card, Button, Divider } from '../../components';
import { colors, spacing } from '../../constants/theme';

export default function HomeScreen() {
  const { user, signOut } = useAuth();
  const { name, description, accentColor } = useProject();

  return (
    <Container safeTop>
      {/* Header */}
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          paddingVertical: spacing.lg,
        }}
      >
        <Text variant="h3">{name}</Text>
        <Button onPress={signOut} variant="ghost" size="sm">
          Sign out
        </Button>
      </View>

      <Divider marginVertical={0} />

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingVertical: spacing['2xl'], gap: spacing.xl }}
        showsVerticalScrollIndicator={false}
      >
        {/* Welcome */}
        <View>
          <Text variant="h1" style={{ marginBottom: spacing.sm }}>
            {user?.name ? `Welcome, ${user.name.split(' ')[0]}` : 'Welcome'}
          </Text>
          {description ? (
            <Text variant="body" color={colors.textSecondary}>
              {description}
            </Text>
          ) : null}
        </View>

        {/* Getting started card */}
        <Card variant="raised">
          <View style={{ gap: spacing.md }}>
            <View
              style={{
                width: 36,
                height: 36,
                borderRadius: 10,
                backgroundColor: accentColor + '18',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Text variant="h3" color={accentColor}>
                {'\u2728'}
              </Text>
            </View>
            <Text variant="h3">Your app is live</Text>
            <Text variant="body" color={colors.textSecondary}>
              This app is powered by the Recursiv SDK. Agents are building new features — check back soon.
            </Text>
          </View>
        </Card>
      </ScrollView>
    </Container>
  );
}
