import _createImagesHoverButton from '../ui_core/_createImagesHoverButton';
import _addElseRemoveClass from '../ui_core/_addElseRemoveClass';
import getAbsoluteRectangle from '../ui_core/getAbsoluteRectangle';
import isNullOrUndefined from '../core/isNullOrUndefined';
import PropertyBindingFactory from '../mvvm/PropertyBindingFactory';
export default function _createImageHoverNotificationToggleButton({
		disposes, img, imgHover, imgActive, imgActiveHover, 
		imgHasNotification,
		imgHasNotificationActive, 
		className,
		me, 
		model, 
		propertyNameToggled, 
		propertyNameHasNotification,
		includePosition,
		useMouseDown
	}){
	if(!className) throw new Error('className');
	if(!Array.isArray(className)){
		className = [className];
	}
	className = className.concat(['image-hover-button', 'notification-toggle-button']);
	if(isNullOrUndefined(propertyNameToggled))
		throw new Error('propertyNameToggled');
	if(!imgHover){
		imgHover=imgActive;
	}
	if(!imgActiveHover)
		imgActiveHover = imgActive;
	const imgs = [img, imgHover, imgActive, imgActiveHover, imgHasNotification];
	if(imgHasNotificationActive)
		imgs.push(imgHasNotificationActive);
	let entered = false, bindingToggled, bindingHasNotification;
	const [button, setImg] = _createImagesHoverButton(
		imgs, className, ()=>{
			bindingToggled.set(bindingToggled.get()?false:(includePosition?{position:getAbsoluteRectangle(button)}:true));
		}, disposes, useMouseDown);
	const hasNotification = ()=>bindingHasNotification&&bindingHasNotification.get();
	const update = ()=>{
		if(entered){
			if(bindingToggled.get()){
				setImg(3);
				return;
			}
			setImg(1);
			return;
		}
		if(bindingToggled.get()){
			if(hasNotification()){
				setImg(5);
				return;
			}
			setImg(2);
			return;
		}
		if(hasNotification()){
			setImg(4);
			return;
		}
		setImg(0);
	};
	if(propertyNameHasNotification){
		bindingHasNotification = PropertyBindingFactory.standard(me, model, propertyNameHasNotification,
		(value)=>{
			_addElseRemoveClass(value, 'has-notification', button);
			update();
		}, true);	
	}
	bindingToggled = PropertyBindingFactory.standard(
		me, model, propertyNameToggled, (value)=>{
		_addElseRemoveClass(value, 'toggled', button);
		_addElseRemoveClass(!value, 'untoggled', button);
		update();
	}, true);
	const enter = ()=>{
		entered = true;
		update();
	};
	const leave = ()=>{
		entered = false;
		update();
	};
	update();
	button.addEventListener('mouseenter', enter);
	button.addEventListener('mouseleave', leave);
	button.addEventListener('focus', enter);
	button.addEventListener('blur', leave);
	return button;
}