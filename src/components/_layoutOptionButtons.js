import i from '../ui_core/i';
import E from '../ui_core/E';
import _createImageActiveHoverButton from '../ui_core/_createImageActiveHoverButton';
import LayoutOptions from '../enums/LayoutOptions';
export default function _layoutOptionButtons(layoutOptions, setLayout, disposes){
	let layoutOptionsFlags;
	if(Array.isArray(layoutOptions)){
		layoutOptionsFlags =0;
		layoutOptions.forEach(l=>layoutOptionsFlags|=l);
	}
	else{
		layoutOptionsFlags = layoutOptions;
	}
	let element = E.div('layout-option-buttons');
	const mapLayoutOptionToSetActive = new Map();
	let clearCurrentlyActive;
	let createButtonIfHasOption = (layoutOption, iconName, iconNameHover)=>{
		if((layoutOptionsFlags&layoutOption)===layoutOption){
			const imgHover = i(iconNameHover);
			const [button, setButtonActive] = 
				_createImageActiveHoverButton({
					img:i(iconName), imgHover, imgActiveHover:imgHover, imgActive:imgHover,
					className:'grid-button', callback:()=>setLayout(layoutOption),
					disposes
				});
			mapLayoutOptionToSetActive.set(layoutOption, setButtonActive);
			element.appendChild(button);
		}
	};
	createButtonIfHasOption(LayoutOptions.Grid, 'GridLayout', 'GridLayoutHover');
	createButtonIfHasOption(LayoutOptions.SingleItemPerRow, 'SingleItemPerRowLayout', 'SingleItemPerRowLayoutHover');
	const setActive = (value)=>{
		if(clearCurrentlyActive){
			clearCurrentlyActive();
		}
		const s = mapLayoutOptionToSetActive.get(value);
		if(!s){
			clearCurrentlyActive = null;
			return;
		}
		s(true);
		clearCurrentlyActive = ()=>s(false);
	};
	return [element, setActive];
}