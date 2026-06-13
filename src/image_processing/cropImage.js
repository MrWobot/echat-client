import E from '../ui_core/E';
import isNullOrUndefined from '../core/isNullOrUndefined';
function cropImage({img, croppingRectangle, format, quality, toProfile, asImageData}){
	return new Promise((resolve, reject)=>{
		const {iW, iH, rT, rL, rW, rH}=croppingRectangle;
		_validate(croppingRectangle);
		const portionCanvas = E.canvas();	
		const portionCanvasContext = portionCanvas.getContext('2d');
		const dimensions = _getFinalCroppedDimensions(toProfile, croppingRectangle, img);
		const [finalCroppedWidth, finalCroppedHeight] = dimensions;
		portionCanvas.width = finalCroppedWidth;
		portionCanvas.height = finalCroppedHeight;
		const bufferCanvas = E.canvas();
		const bufferCanvasContext = bufferCanvas.getContext('2d');
		bufferCanvas.width = img.width;
		bufferCanvas.height = img.height;
		bufferCanvasContext.drawImage(img, 0, 0, img.naturalWidth, img.naturalHeight, 0, 0, iW, iH);
		portionCanvasContext.drawImage(bufferCanvas, rL, rT, rW, rH, 0, 0,
			finalCroppedWidth, finalCroppedHeight);
		portionCanvas.toBlob((blob)=>{
			if(isNullOrUndefined(blob)){
				reject(new Error('Failed to parse to blob'));
				return;
			}
			resolve({blob, dimensions});
		},format, quality);
	});
}
function _validate(croppingRectangle){
	const {iW, iH, rT, rL, rW, rH}=croppingRectangle;
	const v = (value, name, allowZero)=>{
		if(isNullOrUndefined(value)||((!allowZero)&&(value<=0)))
			throw new Error(`${name} was ${value}`);
	};
	v(iW, 'iW', false);
	v(iH, 'iH', false);
	v(rL, 'rL', true);
	v(rT, 'rT', true);
	v(rH, 'rH', false);
	v(rW, 'rW', false);
}
function _getFinalCroppedDimensions(toProfile, croppingRectangle, img){
	let {w, h, a} = toProfile||{};
	const {iW, iH, rT, rL, rW, rH}=croppingRectangle;
	if(!isNullOrUndefined(w)){
		if(!isNullOrUndefined(h)){
			return [w, h];
		}
		if(isNullOrUndefined(a)){
			a = rW/rH;
		}
		return [w, w/a];
	}
	if(!isNullOrUndefined(h)){
		if(isNullOrUndefined(a)){
			a = rW/rH;
		}
		return [a*h, h];
	}
	const {width, height} = img;
	w = width*rW/iW;
	h = w*rH/rW;
	return [w, h];
}
export default cropImage;