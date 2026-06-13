import E from '../ui_core/E';
import _loadMultimediaImage from '../views/_loadMultimediaImage';
import isNullOrUndefined from '../core/isNullOrUndefined';
import './Avatar.scss';
export default function _createAvatar(model, disposes){	
	const element = E.div('avatar');
	const img = E.img();
	element.appendChild(img);
	let disposeCurrentLoad;
	const uponModelLoaded = ()=>{
		if(disposeCurrentLoad)
			disposeCurrentLoad();
		const {mainPicture}=model;
		if(!isNullOrUndefined(mainPicture)){
			disposeCurrentLoad = _loadMultimediaImage(img, mainPicture);
		}
	};
	if(model.addEventListener){
		disposes.push(model.addEventListener('loaded', uponModelLoaded));
	}
	uponModelLoaded();
	disposes.push(()=>{
		if(disposeCurrentLoad)disposeCurrentLoad();
	});
	return element;
}