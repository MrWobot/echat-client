import isNullOrUndefined from '../core/isNullOrUndefined';
import MultimediaTokenHelper from '../multimedia/MultimediaTokenHelper';
import MultimediaSubType from '../enums/MultimediaSubType';
export default function _loadMultimediaImage(img, multimediaToken, multimediaSubType){
	if(isNullOrUndefined(multimediaToken))
	{
		img.src = null;
		return;
	}
	const disposes = [];
	const loadBackupImg = (err)=>{
		img.removeEventListener('error', loadBackupImg);
		img.src = MultimediaTokenHelper.getUrl(multimediaToken);
	};
	img.addEventListener('error', loadBackupImg);
	disposes.push(()=>img.removeEventListener('error', loadBackupImg));
	img.src = MultimediaTokenHelper.getUrl(multimediaToken,
		multimediaSubType?multimediaSubType:MultimediaSubType.ThumbnailPicture);
	const onLoad = ()=>{
		img.classList.add('visible');
	};
	img.addEventListener('load', onLoad);
	disposes.push(()=>img.removeEventListener('load', onLoad));
	return ()=>disposes.forEach(d=>d());
}