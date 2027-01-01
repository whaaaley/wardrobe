import '../style.css'
import { drawWith } from '../../svelte/draw.ts'
import Button from './Button.svelte'
import Field from './Field.svelte'
import Page from './Page.svelte'
import Stack from './Stack.svelte'
import Switch from './Switch.svelte'
import Table from './Table.svelte'
import Window from './Window.svelte'

export const draw = drawWith({ Page, Button, Switch, Field, Table, Window, Stack })
