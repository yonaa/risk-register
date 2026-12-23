<script setup lang="ts">
/** Risk fields outside the eight step bodies; shared by the form page and the one-popup layout. */
import { translate, localize, unitName, pickLanguage, hasPermission } from '@/entities/risk'

const props = defineProps<{ risk: any; part: 'status' | 'owner' | 'done' | 'review' }>()

const RISK_STATES = ['Active', 'Retired']

function setField(field: string, event: Event) {
  props.risk[field] = (event.target as HTMLInputElement).value
}
</script>

<template>
  <fieldset
    :disabled="!hasPermission('risk', risk.code)"
    class="contents"
  >
    <template v-if="part === 'status'">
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
    </template>

    <template v-else-if="part === 'owner'">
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
    </template>

    <template v-else-if="part === 'done'">
      <label class="f">
        <span>{{ pickLanguage('Treatment already done|Penanganan yang telah dilakukan') }}</span>
        <textarea
          :value="risk.done || ''"
          @change="setField('done', $event)"
        ></textarea>
      </label>
    </template>

    <template v-else>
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
    </template>
  </fieldset>
</template>
