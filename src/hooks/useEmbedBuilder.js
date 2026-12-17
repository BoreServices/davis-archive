import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  classicHasContent,
  classicToV2,
  createInitialConfig,
  hydrateConfig,
  newButton,
  newComponent,
  newField,
  stripIds,
  uid,
} from '../services/embedConfig'
import {
  decodeShareConfig,
  generateScript,
  validateConfig,
} from '../services/embedScriptGenerator'

const STORAGE_KEY = 'expel.embed-builder.v1'
export const SHARE_PARAM = 'c'

function loadInitialConfig() {
  if (typeof window !== 'undefined') {
    const params = new URLSearchParams(window.location.search)
    const shared = decodeShareConfig(params.get(SHARE_PARAM))
    if (shared) return hydrateConfig(shared)
  }
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY)
    if (stored) return hydrateConfig(JSON.parse(stored))
  } catch {
    // ignore corrupt storage
  }
  return createInitialConfig()
}

export function useEmbedBuilder() {
  const [config, setConfig] = useState(loadInitialConfig)
  const [mirrored, setMirrored] = useState(false)
  const savedTimer = useRef(null)

  useEffect(() => {
    window.clearTimeout(savedTimer.current)
    savedTimer.current = window.setTimeout(() => {
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(stripIds(config)))
      } catch {
        // storage full or unavailable
      }
    }, 250)
    return () => window.clearTimeout(savedTimer.current)
  }, [config])

  const script = useMemo(() => generateScript(config), [config])
  const validation = useMemo(() => validateConfig(config), [config])

  const patch = useCallback((updater) => {
    setConfig((current) => updater(current))
  }, [])

  const setMode = useCallback((mode) => {
    setConfig((current) => {
      if (mode === current.mode) return current
      if (mode === 'v2' && !current.v2FromClassic && !current.v2.components.length) {
        if (classicHasContent(current.classic)) {
          return {
            ...current,
            mode: 'v2',
            v2: classicToV2(current.classic),
            v2FromClassic: true,
          }
        }
      }
      return { ...current, mode }
    })
  }, [])

  const setContent = useCallback(
    (content) => patch((current) => ({ ...current, content })),
    [patch],
  )

  const updateClassic = useCallback(
    (key, value) =>
      patch((current) => ({
        ...current,
        classic: { ...current.classic, [key]: value },
      })),
    [patch],
  )

  const updateField = useCallback(
    (id, changes) =>
      patch((current) => ({
        ...current,
        classic: {
          ...current.classic,
          fields: current.classic.fields.map((field) =>
            field.id === id ? { ...field, ...changes } : field,
          ),
        },
      })),
    [patch],
  )

  const addField = useCallback(
    () =>
      patch((current) => ({
        ...current,
        classic: {
          ...current.classic,
          fields: [...current.classic.fields, newField()],
        },
      })),
    [patch],
  )

  const removeField = useCallback(
    (id) =>
      patch((current) => ({
        ...current,
        classic: {
          ...current.classic,
          fields: current.classic.fields.filter((field) => field.id !== id),
        },
      })),
    [patch],
  )

  const moveField = useCallback(
    (id, direction) =>
      patch((current) => {
        const fields = [...current.classic.fields]
        const index = fields.findIndex((field) => field.id === id)
        const next = index + direction
        if (index < 0 || next < 0 || next >= fields.length) return current
        ;[fields[index], fields[next]] = [fields[next], fields[index]]
        return { ...current, classic: { ...current.classic, fields } }
      }),
    [patch],
  )

  const updateButton = useCallback(
    (id, changes) =>
      patch((current) => ({
        ...current,
        classic: {
          ...current.classic,
          buttons: current.classic.buttons.map((button) =>
            button.id === id ? { ...button, ...changes } : button,
          ),
        },
      })),
    [patch],
  )

  const addButton = useCallback(
    () =>
      patch((current) => ({
        ...current,
        classic: {
          ...current.classic,
          buttons: [...current.classic.buttons, newButton()],
        },
      })),
    [patch],
  )

  const removeButton = useCallback(
    (id) =>
      patch((current) => ({
        ...current,
        classic: {
          ...current.classic,
          buttons: current.classic.buttons.filter((button) => button.id !== id),
        },
      })),
    [patch],
  )

  const updateV2 = useCallback(
    (key, value) =>
      patch((current) => ({ ...current, v2: { ...current.v2, [key]: value } })),
    [patch],
  )

  const addComponent = useCallback(
    (type) =>
      patch((current) => ({
        ...current,
        v2: {
          ...current.v2,
          components: [...current.v2.components, newComponent(type)],
        },
      })),
    [patch],
  )

  const updateComponent = useCallback(
    (id, changes) =>
      patch((current) => ({
        ...current,
        v2: {
          ...current.v2,
          components: current.v2.components.map((component) =>
            component.id === id ? { ...component, ...changes } : component,
          ),
        },
      })),
    [patch],
  )

  const removeComponent = useCallback(
    (id) =>
      patch((current) => ({
        ...current,
        v2: {
          ...current.v2,
          components: current.v2.components.filter(
            (component) => component.id !== id,
          ),
        },
      })),
    [patch],
  )

  const moveComponent = useCallback(
    (id, direction) =>
      patch((current) => {
        const components = [...current.v2.components]
        const index = components.findIndex((component) => component.id === id)
        const next = index + direction
        if (index < 0 || next < 0 || next >= components.length) return current
        ;[components[index], components[next]] = [components[next], components[index]]
        return { ...current, v2: { ...current.v2, components } }
      }),
    [patch],
  )

  const updateRowButton = useCallback(
    (componentId, buttonId, changes) =>
      patch((current) => ({
        ...current,
        v2: {
          ...current.v2,
          components: current.v2.components.map((component) =>
            component.id === componentId
              ? {
                  ...component,
                  buttons: component.buttons.map((button) =>
                    button.id === buttonId ? { ...button, ...changes } : button,
                  ),
                }
              : component,
          ),
        },
      })),
    [patch],
  )

  const addRowButton = useCallback(
    (componentId) =>
      patch((current) => ({
        ...current,
        v2: {
          ...current.v2,
          components: current.v2.components.map((component) =>
            component.id === componentId
              ? { ...component, buttons: [...component.buttons, newButton()] }
              : component,
          ),
        },
      })),
    [patch],
  )

  const removeRowButton = useCallback(
    (componentId, buttonId) =>
      patch((current) => ({
        ...current,
        v2: {
          ...current.v2,
          components: current.v2.components.map((component) =>
            component.id === componentId
              ? {
                  ...component,
                  buttons: component.buttons.filter((button) => button.id !== buttonId),
                }
              : component,
          ),
        },
      })),
    [patch],
  )

  const importClassic = useCallback(() => {
    patch((current) => ({
      ...current,
      mode: 'v2',
      v2: classicToV2(current.classic),
      v2FromClassic: true,
    }))
  }, [patch])

  const reset = useCallback(() => {
    setConfig(createInitialConfig())
    setMirrored(true)
  }, [])

  const markMirrored = useCallback(() => setMirrored(true), [])
  const unmarkMirrored = useCallback(() => setMirrored(false), [])

  return {
    config,
    script,
    validation,
    mirrored,
    markMirrored,
    unmarkMirrored,
    setMode,
    setContent,
    updateClassic,
    updateField,
    addField,
    removeField,
    moveField,
    updateButton,
    addButton,
    removeButton,
    updateV2,
    addComponent,
    updateComponent,
    removeComponent,
    moveComponent,
    updateRowButton,
    addRowButton,
    removeRowButton,
    importClassic,
    reset,
  }
}

export { uid }
