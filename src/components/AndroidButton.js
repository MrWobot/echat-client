import _createImageHoverButton from '../ui_core/_createImageHoverButton';
import i from '../ui_core/i';
import FilesRelayDialog from '../components/filesrelay/FilesRelayDialog';
import NativeAPI from '../api/NativeAPI';
import './MobileAppButton.css';
import ICON_ANDROID_HOVER from '../icons/AndroidArmsUp';
import ICON_ANDROID from '../icons/Android';
const INTERVAL_TILL_START_WAVING = 2000, WAVE_INTERVAL = 3000, 
SUB_WAVES_INTERVAL=300, DURATION_WAVE=300, N_SUB_WAVES=2, N_WAVES=4;
export default class AndroidButton{
	constructor(){
		this._handleClicked= this._handleClicked.bind(this);
		this._setWaving= this._setWaving.bind(this);
		const disposes = [];
		this._element = _createImageHoverButton(i('Android'), i('AndroidArmsUp'),
			['mobile-app-button', 'android-button'], this._handleClicked, disposes);
		this._img = this._element.childNodes[0];
		this._noMoreWaves = false;
		this._element.addEventListener('mouseenter', ()=>this._noMoreWaves=true);
		if((!NativeAPI.isNative)&&window.userAgent&&(window.userAgent.toLowerCase().indexOf('android')>=0)){
			setTimeout(()=>this._waves(N_WAVES), INTERVAL_TILL_START_WAVING);
		}
	}
	get element(){
		return this._element;
	}
	_setWaving(value){
		this._img.src = value?ICON_ANDROID_HOVER:ICON_ANDROID;
	}
	_waves(nWaves){
		var nWave=0;
		let nextWave;
		nextWave = ()=>{
			if(this._noMoreWaves)return;
			nWave++;
			var nSubWave = 1;
			let subWave;
			subWave = ()=>{
			if(this._noMoreWaves)return;
				this._setWaving(true);
				setTimeout(()=>{
					if(this._noMoreWaves)return;
					this._setWaving(false);
					if(nSubWave<N_SUB_WAVES){
						setTimeout(subWave, SUB_WAVES_INTERVAL);
						nSubWave++;
						return;
					}
					if(nWave>=nWaves)
						return;
					setTimeout(nextWave, WAVE_INTERVAL);
				}, DURATION_WAVE);
			};
			subWave();
		};
		nextWave();
	}
	_handleClicked(){
		FilesRelayDialog.show({
			options:[{text:'OK'}],
			message:'Coming Soon! Sorry for the wait!',  
			title:'App for Android™'
		});
	}
}