<script setup lang="ts">
/** One coloured section of the Excel risk popup; its fields follow the Risk Input sheet column group. */
import { translate, localize, unitName, pickLanguage } from '@/entities/risk'
import type { ExcelSectionDefinition } from '../model/excel-sections'
import RiskForm from './RiskForm.vue'
import InitialStatusFields from './InitialStatusFields.vue'

const props = defineProps<{
  section: ExcelSectionDefinition
  sectionIndex: number
  risk: any
  canEdit: boolean
}>()

const RISK_STATES = ['Active', 'Retired']

function setField(field: string, event: Event) {
  props.risk[field] = (event.target as HTMLInputElement).value
}
</script>

<template>
  <section
    :id="section.anchor"
    class="xs"
  >
    <h3 :style="{ background: section.background, color: section.color }">
      {{ sectionIndex + 1 }} · {{ pickLanguage(section.label) }}
    </h3>

    <div class="xsb">
      <template v-if="sectionIndex === 0">
        <fieldset
          :disabled="!canEdit"
          class="contents"
        >
          <div class="row">
            <label class="f">
              <span>{{ translate('code') }}</span>
              <input
                :value="risk.code"
                disabled
              >
            </label>

            <label class="f">
              <span>{{ pickLanguage('Risk status|Status risiko') }}</span>
              <select
                :value="risk.state === 'Inactive' ? 'Retired' : risk.state || 'Active'"
                @change="setField('state', $event)"
              >
                <option
                  v-for="riskState in RISK_STATES"
                  :key="riskState"
                  :value="riskState"
                >
                  {{ riskState }}
                </option>
              </select>
            </label>

            <label class="f">
              <span>{{ translate('appr') }}</span>
              <input
                :value="translate(risk.st)"
                disabled
              >
            </label>
          </div>
        </fieldset>

        <RiskForm
          :steps="[0, 1, 2, 3]"
          in-excel-form
        />
      </template>

      <template v-else-if="sectionIndex === 1">
        <RiskForm
          :steps="[4]"
          in-excel-form
        />

        <fieldset
          :disabled="!canEdit"
          class="contents"
        >
          <InitialStatusFields :risk="risk" />
        </fieldset>
      </template>

      <fieldset
        v-else-if="sectionIndex === 2"
        :disabled="!canEdit"
        class="contents"
      >
        <div class="row">
          <label class="f">
            <span>{{ translate('owner') }}</span>
            <input
              :value="risk.owner || ''"
              @change="setField('owner', $event)"
            >
          </label>

          <label class="f">
            <span>{{ translate('ownerPos') }}</span>
            <input
              :value="localize(risk.pos)"
              @change="setField('pos', $event)"
            >
          </label>
        </div>

        <div class="row">
          <label class="f">
            <span>{{ pickLanguage('Owner phone|No. HP pemilik') }}</span>
            <input
              type="tel"
              :value="risk.hp || ''"
              placeholder="08xx-xxxx-xxxx"
              @change="setField('hp', $event)"
            >
          </label>

          <label class="f">
            <span>{{ pickLanguage('Owner e-mail|E-mail pemilik') }}</span>
            <input
              type="email"
              :value="risk.em || ''"
              placeholder="nama@perusahaan.co.id"
              @change="setField('em', $event)"
            >
          </label>
        </div>
      </fieldset>

      <template v-else-if="sectionIndex === 3">
        <RiskForm
          :steps="[5, 6]"
          in-excel-form
        />

        <fieldset
          :disabled="!canEdit"
          class="contents"
        >
          <label class="f">
            <span>{{ pickLanguage('Treatment already done|Penanganan yang telah dilakukan') }}</span>
            <textarea
              :value="risk.done || ''"
              @change="setField('done', $event)"
            ></textarea>
          </label>
        </fieldset>
      </template>

      <RiskForm
        v-else-if="sectionIndex === 4"
        :steps="[7]"
        in-excel-form
      />

      <fieldset
        v-else
        :disabled="!canEdit"
        class="contents"
      >
        <div class="row">
          <label class="f">
            <span>{{ pickLanguage('Assessor (unit)|Penilai (unit kerja)') }}</span>
            <input
              :value="unitName(risk.u)"
              disabled
            >
          </label>

          <label class="f">
            <span>{{ pickLanguage('Next review date|Tanggal review selanjutnya') }}</span>
            <input
              type="date"
              :value="risk.nrv || ''"
              @change="setField('nrv', $event)"
            >
          </label>
        </div>

        <div class="row">
          <label class="f">
            <span>{{ pickLanguage('Registration date|Tanggal registrasi') }}</span>
            <input
              type="date"
              :value="risk.rd || ''"
              @change="setField('rd', $event)"
            >
          </label>

          <label class="f">
            <span>{{ pickLanguage('Revision no.|Nomor revisi') }}</span>
            <input
              type="number"
              :value="risk.rev || ''"
              @change="setField('rev', $event)"
            >
          </label>
        </div>

        <label class="f">
          <span>{{ pickLanguage('Review status, date & comments|Status tanggal & komentar kajian') }}</span>
          <textarea
            :value="risk.rv || ''"
            @change="setField('rv', $event)"
          ></textarea>
        </label>
      </fieldset>
    </div>
  </section>
</template>
