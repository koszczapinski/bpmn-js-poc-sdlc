import { BpmnModdle } from 'bpmn-moddle'
import Linter from 'bpmnlint/lib/linter'
import zeebeModdle from 'zeebe-bpmn-moddle/resources/zeebe.json'
import { describe, expect, it } from 'vitest'
import { bpmnlintConfig } from './bpmnEditor'

async function lint(extensionElements: string) {
  const moddle = new BpmnModdle({ zeebe: zeebeModdle })
  const { rootElement } = await moddle.fromXML(`<?xml version="1.0" encoding="UTF-8"?>
<bpmn:definitions xmlns:bpmn="http://www.omg.org/spec/BPMN/20100524/MODEL"
  xmlns:zeebe="http://camunda.org/schema/zeebe/1.0" id="Definitions_1"
  targetNamespace="http://bpmn.io/schema/bpmn">
  <bpmn:process id="Process_1">
    <bpmn:serviceTask id="Task_1">${extensionElements}</bpmn:serviceTask>
  </bpmn:process>
</bpmn:definitions>`)
  return new Linter(bpmnlintConfig).lint(rootElement)
}

describe('bpmnlint configuration', () => {
  it('AC-LINT-1: flags a Service Task without a Zeebe job type', async () => {
    expect(await lint('')).toEqual({
      'camunda/zeebe-service-task-definition': [
        expect.objectContaining({
          id: 'Task_1',
          category: 'error',
          message: 'Service Task requires a Zeebe job type',
        }),
      ],
    })
  })

  it('AC-LINT-1: accepts a Service Task with a Zeebe job type', async () => {
    const taskDefinition =
      '<bpmn:extensionElements><zeebe:taskDefinition type="archive" /></bpmn:extensionElements>'
    expect(await lint(taskDefinition)).toEqual({})
  })
})
