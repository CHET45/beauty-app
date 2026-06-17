import React, { useEffect, useState } from 'react';
import { Animated, Platform, StyleSheet, Text, View } from 'react-native';
import type { Service, ServicePayload } from '@/types/service';
import { P } from '@/theme';
import { Button, GoldSwitch, useElementHover } from '@/components/ui';
import { ServiceForm } from './ServiceForm';
import { useServiceForm } from './useServiceForm';

type Props = {
  service: Service;
  isSubmitting: boolean;
  onToggle: (service: Service) => Promise<void>;
  onUpdate: (id: number, payload: ServicePayload) => Promise<void>;
  onDeleteRequest: (service: Service) => void;
};

export function ServiceCard({
  service,
  isSubmitting,
  onToggle,
  onUpdate,
  onDeleteRequest,
}: Props) {
  const { ref, hovered } = useElementHover();
  const [isEditing, setIsEditing] = useState(false);

  return (
    <View
      ref={ref}
      style={[
        styles.card,
        hovered && !isEditing && styles.cardHovered,
        !isEditing && !service.is_active && styles.cardInactive,
        isEditing && styles.cardEditing,
      ]}
    >
      {isEditing ? (
        <CardEditor
          service={service}
          onUpdate={onUpdate}
          onDone={() => setIsEditing(false)}
        />
      ) : (
        <CardView
          service={service}
          hovered={hovered}
          isSubmitting={isSubmitting}
          onEdit={() => setIsEditing(true)}
          onDelete={() => onDeleteRequest(service)}
          onToggle={() => onToggle(service)}
        />
      )}
    </View>
  );
}

function CardView(props: {
  service: Service;
  hovered: boolean;
  isSubmitting: boolean;
  onEdit: () => void;
  onDelete: () => void;
  onToggle: () => void;
}) {
  const { service, hovered, isSubmitting } = props;
  const inactive = !service.is_active;

  const [anim] = useState(() => new Animated.Value(0));
  useEffect(() => {
    Animated.timing(anim, {
      toValue: hovered ? 1 : 0,
      duration: hovered ? 200 : 150,
      useNativeDriver: Platform.OS !== 'web',
    }).start();
  }, [hovered, anim]);

  return (
    <View style={view.root}>
      <View style={[view.pill, inactive ? view.pillInactive : view.pillActive]}>
        <View style={[view.dot, inactive ? view.dotInactive : view.dotActive]} />
        <Text style={[view.pillText, inactive ? view.pillTextInactive : view.pillTextActive]}>
          {inactive ? 'Inactive' : 'Active'}
        </Text>
      </View>

      <Text style={[view.name, inactive && view.nameInactive]} numberOfLines={2}>
        {service.name}
      </Text>

      {service.description ? (
        <Text style={view.description} numberOfLines={2}>
          {service.description}
        </Text>
      ) : null}

      <View style={view.stats}>
        <Stat label="Duration" value={`${service.duration_minutes} min`} dim={inactive} />
        <View style={view.statSep} />
        <Stat
          label="Price"
          value={`EUR ${Number(service.price).toFixed(2)}`}
          dim={inactive}
          accent
        />
      </View>

      <Animated.View style={[view.hoverBar, { opacity: anim }]}>
        <View style={view.hoverLeft}>
          <Text style={view.hoverLabel}>Active</Text>
          <GoldSwitch
            value={service.is_active}
            onValueChange={props.onToggle}
            disabled={isSubmitting}
          />
        </View>
        <View style={view.hoverRight}>
          <Button label="Edit" variant="ghost" compact onPress={props.onEdit} disabled={isSubmitting} />
          <Button label="Delete" variant="danger" compact onPress={props.onDelete} disabled={isSubmitting} />
        </View>
      </Animated.View>
    </View>
  );
}

function Stat(props: { label: string; value: string; dim?: boolean; accent?: boolean }) {
  return (
    <View style={view.stat}>
      <Text style={view.statLabel}>{props.label}</Text>
      <Text
        style={[
          props.accent ? view.statAccent : view.statValue,
          props.dim && view.statDim,
        ]}
      >
        {props.value}
      </Text>
    </View>
  );
}

function CardEditor(props: {
  service: Service;
  onUpdate: (id: number, payload: ServicePayload) => Promise<void>;
  onDone: () => void;
}) {
  const { service } = props;
  const form = useServiceForm({
    name: service.name,
    description: service.description ?? '',
    duration: String(service.duration_minutes),
    price: String(service.price),
    isActive: service.is_active,
  });
  const [isSaving, setIsSaving] = useState(false);

  async function save() {
    const payload = form.buildPayload();
    if (!payload) return;
    setIsSaving(true);
    try {
      await props.onUpdate(service.id, payload);
      props.onDone();
    } catch (e) {
      form.setError(e instanceof Error ? e.message : 'Failed to save changes.');
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <View style={editor.root}>
      <Text style={editor.title}>Editing</Text>
      <ServiceForm form={form} disabled={isSaving} />
      <View style={editor.actions}>
        <Button label="Cancel" variant="ghost" onPress={props.onDone} disabled={isSaving} />
        <Button
          label="Save"
          variant="primary"
          onPress={save}
          disabled={isSaving}
          loading={isSaving}
          loadingLabel="Saving..."
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: P.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: P.border,
    overflow: 'hidden',
  },
  cardHovered: {
    backgroundColor: P.surfaceHover,
    borderColor: P.borderHover,
  },
  cardInactive: {
    backgroundColor: P.inactiveBg,
    borderColor: P.inactiveBorder,
    borderLeftWidth: 3,
    borderLeftColor: P.inactiveGray,
    opacity: 0.75,
  },
  cardEditing: {
    backgroundColor: P.surfaceEdit,
    borderColor: P.borderEdit,
    borderLeftWidth: 3,
    borderLeftColor: P.gold,
  },
});

const view = StyleSheet.create({
  root: { padding: 20, gap: 12 },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
    borderWidth: 1,
  },
  pillActive: { backgroundColor: P.activeBg, borderColor: 'rgba(123,173,148,0.25)' },
  pillInactive: { backgroundColor: 'rgba(74,69,96,0.20)', borderColor: P.inactiveBorder },
  dot: { width: 6, height: 6, borderRadius: 3 },
  dotActive: { backgroundColor: P.activeGreen },
  dotInactive: { backgroundColor: P.inactiveGray },
  pillText: { fontSize: 11, fontWeight: '600', letterSpacing: 0.5 },
  pillTextActive: { color: P.activeGreen },
  pillTextInactive: { color: P.textMuted },
  name: { fontSize: 20, fontWeight: '700', color: P.text, letterSpacing: -0.3 },
  nameInactive: { color: P.textSub },
  description: { fontSize: 13, color: P.textSub, lineHeight: 19 },
  stats: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  stat: { gap: 2 },
  statLabel: {
    fontSize: 11,
    fontWeight: '500',
    color: P.textMuted,
    letterSpacing: 0.6,
    textTransform: 'uppercase',
  },
  statValue: { fontSize: 15, fontWeight: '600', color: P.textSub },
  statAccent: { fontSize: 18, fontWeight: '700', color: P.gold, letterSpacing: -0.2 },
  statDim: { color: P.textMuted },
  statSep: { width: 1, height: 28, backgroundColor: P.border },
  hoverBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 12,
    marginTop: 4,
    borderTopWidth: 1,
    borderTopColor: P.border,
  },
  hoverLeft: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  hoverLabel: { fontSize: 12, fontWeight: '500', color: P.textMuted, letterSpacing: 0.3 },
  hoverRight: { flexDirection: 'row', gap: 8 },
});

const editor = StyleSheet.create({
  root: { padding: 20, gap: 14 },
  title: {
    fontSize: 14,
    fontWeight: '600',
    color: P.gold,
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  actions: {
    flexDirection: 'row',
    gap: 10,
    justifyContent: 'flex-end',
  },
});
