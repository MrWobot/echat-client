const N_FLASHES = 6;
const FLASH_INTERVAL = 80;
export default class ElementFlasher{
	static flash(element){
		var count=0;
		let interval = null;
		if(this._clearFlashInterval)
			this._clearFlashInterval();
		this._clearFlashInterval = ()=>{
			clearInterval(interval);
			element.classList.remove('flash-on');
		};
		interval = setInterval(()=>{
			this._flashOn=!this._flashOn;
			if(this._flashOn)
				element.classList.add('flash-on');
			else
				element.classList.remove('flash-on');
			if(count>N_FLASHES){
				this._clearFlashInterval();
			}
			count++;
		}, FLASH_INTERVAL);
	}
}