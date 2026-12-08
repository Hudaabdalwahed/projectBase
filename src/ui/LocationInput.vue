<script setup lang="ts">
  import { onMounted, onUnmounted, ref, shallowRef, watch } from 'vue'
  import { Point } from 'ol/geom'
  import proj4 from 'proj4'
  import UTMLatLng from 'utm-latlng'
  import * as mgrs from 'mgrs'
  import { Draw } from 'ol/interaction'
  import { Map, View } from 'ol'
  import { fromLonLat } from 'ol/proj'
  import { XYZ } from 'ol/source'
  import TileLayer from 'ol/layer/Tile'
  import VectorLayer from 'ol/layer/Vector'
  import VectorSource from 'ol/source/Vector'
  import SelectComp from './SelectComp.vue'
  import InputComp from './InputComp.vue'
  import ButtonComp from './ButtonComp.vue'
  import { safeT } from '@/i18n/safet'

  const props = defineProps<{ tileUrl?: string; view?: View; projection?: string }>()
  const mapTarget = ref<HTMLElement>()
  const geoJsonValue = defineModel<
    | { type: string; crs: { type: string; properties: { name: string } }; coordinates: number[] }
    | ''
  >()
  const showUTMORmgrs = ref(false)
  const UTMORmgrs = ref('')

  const utmInputs = ref({
    zone: '',
    easting: '',
    northing: '',
    hemisphere: 'N',
  })
  const mgrsInputs = ref({
    grid: '',
    easting: '',
    northing: '',
  })

  function convertMgrsToGeometry(mgrsStr: string) {
    try {
      const [lon, lat] = mgrs.toPoint(mgrsStr.replace(/\s+/g, ''))
      const transformedCoordinates = fromLonLat([lon, lat])
      return new Point(transformedCoordinates)
    } catch (error) {
      console.error('Error converting MGRS to Geometry:', error)
      return null
    }
  }

  function convertUtmToGeometry() {
    try {
      const { zone, hemisphere, easting, northing } = utmInputs.value
      if (!zone || !hemisphere || !easting || !northing) {
        throw new Error('Missing UTM input values.')
      }

      const eastingNum = parseFloat(easting)
      const northingNum = parseFloat(northing)
      if (isNaN(eastingNum) || isNaN(northingNum)) {
        throw new Error('Invalid easting or northing values.')
      }
      const utmConverter = new UTMLatLng()
      const reslanlat = utmConverter.convertUtmToLatLng(
        parseFloat(utmInputs.value.easting),
        parseFloat(utmInputs.value.northing),
        Number(zone),
        utmInputs.value.hemisphere
      )
      if (typeof reslanlat === 'string') throw new Error(reslanlat)
      const transformedCoordinates = fromLonLat([reslanlat.lng, reslanlat.lat])

      return new Point(transformedCoordinates)
    } catch (error) {
      console.error('Error converting UTM to Geometry:', error)
      return null
    }
  }

  const searchByCoordinate = () => {
    let geometry
    if (UTMORmgrs.value === 'mgrs') {
      const mgrsStr = `${mgrsInputs.value.grid} ${mgrsInputs.value.easting} ${mgrsInputs.value.northing}`
      geometry = convertMgrsToGeometry(mgrsStr)
    } else if (UTMORmgrs.value === 'UTM') {
      geometry = convertUtmToGeometry()
    } else {
      geometry = vectorLayer.value?.getSource()?.getFeatures()[0]?.getGeometry()
    }

    if (!(geometry instanceof Point)) return

    const originalCRS = 'EPSG:3857'
    const targetCRS = props.projection ?? 'EPSG:32637'
    const originalCoordinates = geometry.getCoordinates()
    const transformedCoordinates = proj4(originalCRS, targetCRS, originalCoordinates)
    const transformedGeom = {
      type: 'Point',
      crs: {
        type: 'name',
        properties: {
          name: targetCRS,
        },
      },
      coordinates: transformedCoordinates,
    }
    geoJsonValue.value = transformedGeom

    utmInputs.value = {
      zone: '',
      easting: '',
      northing: '',
      hemisphere: 'N',
    }
    mgrsInputs.value = {
      grid: '',
      easting: '',
      northing: '',
    }
    showUTMORmgrs.value = false
  }

  const map = shallowRef<Map | null>(null)
  const vectorLayer = shallowRef<VectorLayer | null>(null)
  const drawInteraction = shallowRef<Draw>()
  const initializeMap = () => {
    vectorLayer.value = new VectorLayer({
      source: new VectorSource(),
    })
    const baseLayer = new TileLayer({
      source: new XYZ({
        url: props.tileUrl,
      }),
    })
    map.value = new Map({
      target: mapTarget.value,
      layers: [baseLayer, vectorLayer.value],
      view: props.view ?? new View({ center: fromLonLat([44, 33]), zoom: 6 }),
    })

    addDrawInteraction()
  }

  const addDrawInteraction = () => {
    if (drawInteraction.value) {
      map.value?.removeInteraction(drawInteraction.value)
    }
    drawInteraction.value = new Draw({
      source: vectorLayer.value?.getSource()!,
      type: 'Point',
    })
    drawInteraction.value.on('drawstart', () => {
      vectorLayer.value?.getSource()?.clear()
    })
    map.value?.addInteraction(drawInteraction.value)
  }

  const cancel = () => {
    geoJsonValue.value = ''
    showUTMORmgrs.value = false
  }

  onMounted(() => {
    initializeMap()
  })

  onUnmounted(() => {
    if (map.value) {
      map.value.setTarget('')
    }
  })

  const options = ref(['UTM', 'mgrs', 'Map'])

  watch(UTMORmgrs, newvale => {
    if (newvale) {
      geoJsonValue.value = ''
      showUTMORmgrs.value = true
    }
  })
</script>

<template>
  <div class="location-container">
    <div class="tools">
      <SelectComp
        :options="options"
        v-model="UTMORmgrs"
        class="method-select"
        title="اختر طريقة الإدخال"
      />
      <div class="result" :class="{ 'has-data': geoJsonValue }">
        {{ geoJsonValue ? 'تم حفظ البيانات' : 'لا يوجد بيانات' }}
      </div>
    </div>

    <Teleport to="body">
      <div v-show="showUTMORmgrs" class="coordinate-modal">
        <div class="modal-backdrop" @click="cancel"></div>

        <div class="modal-content">
          <div class="modal-header">
            <h3>إدخال الإحداثيات</h3>
            <button class="close-btn" @click="cancel" :aria-label="safeT('close')">
              <span class="material-icons-round">close</span>
            </button>
          </div>

          <div class="modal-body">
            <!-- نموذج MGRS -->
            <div v-show="UTMORmgrs === 'mgrs'" class="input-group compact-grid">
              <InputComp
                v-model="mgrsInputs.grid"
                placeholder="42WWE"
                title="المربع الشبكي"
                class="grid-input"
              />
              <InputComp
                v-model="mgrsInputs.easting"
                :placeholder="safeT('easting')"
                type="text"
                title="الإحداثي الشرقي"
                class="easting-input"
              />
              <InputComp
                v-model="mgrsInputs.northing"
                :placeholder="safeT('northing')"
                type="text"
                title="الإحداثي الشمالي"
                class="northing-input"
              />
            </div>

            <!-- نموذج UTM -->
            <div v-show="UTMORmgrs === 'UTM'" class="input-group compact-grid">
              <InputComp
                v-model="utmInputs.zone"
                :placeholder="safeT('37')"
                title="المنطقة"
                class="zone-input"
              />
              <SelectComp
                v-model="utmInputs.hemisphere"
                :options="['N', 'S']"
                title="نصف الكرة"
                class="hemisphere-select"
              />
              <InputComp
                v-model="utmInputs.easting"
                :placeholder="safeT('easting')"
                type="text"
                title="الإحداثي الشرقي"
                class="easting-input"
              />
              <InputComp
                v-model="utmInputs.northing"
                :placeholder="safeT('northing')"
                type="text"
                title="الإحداثي الشمالي"
                class="northing-input"
              />
            </div>

            <!-- الخريطة -->
            <div v-show="UTMORmgrs === 'Map'" class="map-container">
              <div ref="mapTarget" class="map-view"></div>
            </div>
          </div>

          <div class="modal-actions">
            <ButtonComp :do="cancel" title="إلغاء" variant="secondary" />
            <ButtonComp :do="searchByCoordinate" title="موافق" />
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<style scoped>
  .location-container {
    width: 100%;
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
  }

  .tools {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 0.75rem;
    align-items: center;
    width: 100%;
  }

  .method-select {
    width: 100%;
  }

  .result {
    padding: 0.75rem;
    background: var(--bg-secondary, #f8fafc);
    border: 1px solid var(--border-color, #e5e7eb);
    border-radius: var(--br1);
    text-align: center;
    font-size: 0.875rem;
    font-weight: 500;
    transition: all 0.2s ease;
  }

  .result.has-data {
    background: var(--success-light, #dcfce7);
    border-color: var(--success, #16a34a);
    color: var(--success-dark, #15803d);
  }

  /* Modal Styles */
  .coordinate-modal {
    position: fixed;
    top: 0;
    left: 0;
    width: 100vw;
    height: 100vh;
    z-index: var(--l3, 1000);
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .modal-backdrop {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background: rgba(0, 0, 0, 0.5);
    backdrop-filter: blur(4px);
  }

  .modal-content {
    position: relative;
    background: var(--scColor, #ffffff);
    border-radius: var(--br1);
    box-shadow: var(
      --shadow-xl,
      0 20px 25px -5px rgba(0, 0, 0, 0.1),
      0 10px 10px -5px rgba(0, 0, 0, 0.04)
    );
    width: 95%;
    max-width: 500px;
    max-height: 90vh;
    overflow: hidden;
    display: flex;
    flex-direction: column;
    animation: modalSlideIn 0.3s ease-out;
  }

  @keyframes modalSlideIn {
    from {
      opacity: 0;
      transform: scale(0.95) translateY(-10px);
    }
    to {
      opacity: 1;
      transform: scale(1) translateY(0);
    }
  }

  .modal-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 1.25rem 1.5rem;
    border-bottom: 1px solid var(--border-color, #e5e7eb);
    background: var(--bg-secondary, #f8fafc);
  }

  .modal-header h3 {
    margin: 0;
    font-size: 1.25rem;
    font-weight: 600;
    color: var(--text-primary, #1f2937);
  }

  .close-btn {
    background: none;
    border: none;
    padding: 0.5rem;
    border-radius: var(--br1);
    cursor: pointer;
    color: var(--text-secondary, #6b7280);
    display: flex;
    align-items: center;
    justify-content: center;
    transition: all 0.2s ease;
  }

  .close-btn:hover {
    background: var(--hover-color, #f3f4f6);
    color: var(--text-primary, #374151);
  }

  .modal-body {
    flex: 1;
    padding: 1.5rem;
    overflow-y: auto;
    max-height: 60vh;
  }

  /* Input Groups */
  .input-group {
    display: grid;
    gap: 0.75rem;
  }

  .compact-grid {
    grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
  }

  .input-group ::v-deep(.form-field) {
    margin-bottom: 0;
  }

  /* Map Container */
  .map-container {
    border-radius: var(--br1);
    overflow: hidden;
    border: 1px solid var(--border-color, #e5e7eb);
  }

  .map-view {
    width: 100%;
    height: 400px;
    min-height: 300px;
  }

  .modal-actions {
    display: flex;
    gap: 0.75rem;
    justify-content: flex-end;
    padding: 1.25rem 1.5rem;
    border-top: 1px solid var(--border-color, #e5e7eb);
    background: var(--bg-secondary, #f8fafc);
  }

  /* Responsive Design */
  @media (max-width: 768px) {
    .tools {
      grid-template-columns: 1fr;
      gap: 0.5rem;
    }

    .modal-content {
      width: 98%;
      margin: 1rem;
    }

    .modal-body {
      padding: 1.25rem;
    }

    .compact-grid {
      grid-template-columns: 1fr;
    }

    .map-view {
      height: 350px;
    }

    .modal-actions {
      flex-direction: column-reverse;
    }

    .modal-actions ::v-deep(.button-comp) {
      width: 100%;
    }
  }

  @media (max-width: 480px) {
    .modal-header {
      padding: 1rem 1.25rem;
    }

    .modal-body {
      padding: 1rem;
    }

    .modal-actions {
      padding: 1rem 1.25rem;
    }

    .map-view {
      height: 300px;
    }
  }

  /* Scrollbar Styling */
  .modal-body::-webkit-scrollbar {
    width: 6px;
  }

  .modal-body::-webkit-scrollbar-track {
    background: var(--scrollbar-track, #f1f5f9);
    border-radius: var(--br1);
  }

  .modal-body::-webkit-scrollbar-thumb {
    background: var(--scrollbar-thumb, #cbd5e1);
    border-radius: var(--br1);
  }

  .modal-body::-webkit-scrollbar-thumb:hover {
    background: var(--scrollbar-thumb-hover, #94a3b8);
  }
</style>
