import { useRef, useState } from 'react';
import { useSimulationStore } from '../../store/simulationStore';
import { downloadCSV, downloadText } from '../../io/csv';
import { parseConfig, readFileAsText } from '../../io/yamlConfig';
import { Download, Upload, FileJson, FileSpreadsheet, AlertCircle, CheckCircle } from 'lucide-react';

export function YAMLIOPanel() {
  const t = useSimulationStore((s) => s.t);
  const species = useSimulationStore((s) => s.model.species);
  const states = useSimulationStore((s) => s.states);
  const exportCSV = useSimulationStore((s) => s.exportCSVContent);
  const exportYAML = useSimulationStore((s) => s.exportYAMLContent);
  const importYAML = useSimulationStore((s) => s.importYAML);
  const fileRef = useRef<HTMLInputElement | null>(null);
  const [msg, setMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  function doExportCSV() {
    const content = exportCSV();
    downloadCSV(
      `lv-sim_${new Date().toISOString().slice(0, 10)}.csv`,
      content
    );
    flash('ok', `已导出 ${t.length} 行数据`);
  }

  function doExportYAML() {
    const content = exportYAML();
    downloadText(
      `lv-config_${new Date().toISOString().slice(0, 10)}.yaml`,
      content,
      'application/x-yaml'
    );
    flash('ok', '配置已导出为 YAML');
  }

  async function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await readFileAsText(file);
      parseConfig(text);
      importYAML(text);
      flash('ok', `已载入配置 ${file.name}`);
    } catch (err) {
      flash('err', err instanceof Error ? err.message : '载入失败');
    } finally {
      if (fileRef.current) fileRef.current.value = '';
    }
  }

  function flash(type: 'ok' | 'err', text: string) {
    setMsg({ type, text });
    setTimeout(() => setMsg(null), 2500);
  }

  return (
    <div className="space-y-3">
      {msg && (
        <div
          className={`flex items-center gap-2 p-2 rounded-lg text-xs font-medium ${
            msg.type === 'ok'
              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
              : 'bg-rose-50 text-rose-700 border border-rose-200'
          }`}
        >
          {msg.type === 'ok' ? <CheckCircle size={14} /> : <AlertCircle size={14} />}
          {msg.text}
        </div>
      )}

      <div>
        <h4 className="text-xs font-semibold text-neutral-600 uppercase tracking-wide mb-2 flex items-center gap-1.5">
          <FileSpreadsheet size={13} /> 时序数据
        </h4>
        <div className="rounded-xl border border-neutral-200 bg-white p-3 space-y-2">
          <div className="text-[11.5px] text-neutral-500 leading-snug">
            将当前仿真的完整时间序列导出为 CSV，含表头：
            <code className="mx-1 bg-neutral-100 px-1 rounded text-[10.5px]">
              t, {species.join(', ')}
            </code>
            。共 <b>{t.length}</b> 行。
          </div>
          <button
            onClick={doExportCSV}
            className="w-full flex items-center justify-center gap-2 py-2 rounded-lg bg-gradient-to-r from-blue-600 to-sky-600 text-white text-sm font-semibold shadow-sm hover:shadow-md active:scale-[0.98] transition-all"
          >
            <Download size={16} /> 导出 CSV
          </button>
        </div>
      </div>

      <div>
        <h4 className="text-xs font-semibold text-neutral-600 uppercase tracking-wide mb-2 flex items-center gap-1.5">
          <FileJson size={13} /> 实验配置 YAML
        </h4>
        <div className="rounded-xl border border-neutral-200 bg-white p-3 space-y-2">
          <p className="text-[11.5px] text-neutral-500 leading-snug">
            保存或重新载入完整的实验配置：模型类型、参数、初始条件、求解器设置。便于课堂复现与作业提交。
          </p>
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={doExportYAML}
              className="flex items-center justify-center gap-1.5 py-2 rounded-lg bg-violet-600 text-white text-xs font-semibold shadow-sm hover:bg-violet-700 active:scale-[0.98] transition-all"
            >
              <Download size={14} /> 保存 YAML
            </button>
            <button
              onClick={() => fileRef.current?.click()}
              className="flex items-center justify-center gap-1.5 py-2 rounded-lg bg-white border border-neutral-300 text-neutral-700 text-xs font-semibold hover:bg-neutral-50 active:scale-[0.98] transition-all"
            >
              <Upload size={14} /> 载入 YAML
            </button>
            <input
              ref={fileRef}
              type="file"
              accept=".yaml,.yml,text/yaml"
              className="hidden"
              onChange={handleFile}
            />
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-dashed border-neutral-300 bg-neutral-50 p-3 text-[11px] text-neutral-500 leading-relaxed">
        <p className="font-semibold text-neutral-600 mb-1">📌 扩展点提示</p>
        <ul className="list-disc list-inside space-y-0.5">
          <li>新增模型：在 <code>src/models/</code> 实现 <code>PopulationModel</code> 接口并注册工厂。</li>
          <li>新增求解器：在 <code>src/solvers/</code> 实现 <code>ODESolver</code> 接口。</li>
          <li>模型接口保证：<code>derivatives(state, params, t) → number[]</code>。</li>
        </ul>
      </div>
    </div>
  );
}

export default YAMLIOPanel;
