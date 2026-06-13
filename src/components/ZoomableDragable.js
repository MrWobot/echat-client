import E from '../ui_core/E';
import isNullOrUndefined from '../core/isNullOrUndefined';
import EfficientMoveCycle from '../ui_core/EfficientMoveCycle';
import TwoFingerTouch from '../ui_core/TwoFingerTouch';
import FrequencyLimitedCallback from '../core/FrequencyLimitedCallback';
import _createImageHoverButton from '../ui_core/_createImageHoverButton';
import _addElseRemoveClass from '../ui_core/_addElseRemoveClass';
import PropertyBindingFactory from '../mvvm/PropertyBindingFactory';
import './ZoomableDragable.scss';
export default class ZoomableDragable{
	constructor({model, propertyNameSrc, propertyNameZoom, propertyNamePosition}){
		this._model = model;
		this._imgLoaded = this._imgLoaded.bind(this);
		this._srcChanged = this._srcChanged.bind(this);
		this._zoomChanged = this._zoomChanged.bind(this);
		this._positionChanged = this._positionChanged.bind(this);
		this._handleDragStart= this._handleDragStart.bind(this);
		this._handleDragMove = this._handleDragMove.bind(this);
		this._handleDragEnd = this._handleDragEnd.bind(this);
		this._handleWindowResize = this._handleWindowResize.bind(this);
		this._updateWrapperSizeAndPosition = this._updateWrapperSizeAndPosition.bind(this);
		this._updateZoomFromTwoFingerTouch = this._updateZoomFromTwoFingerTouch.bind(this);
		this._setImgWidthHeightXY = this._setImgWidthHeightXY.bind(this);
		this._handleMouseWheelZoom = this._handleMouseWheelZoom.bind(this);
		this._calculateMaxMinPosition= this._calculateMaxMinPosition.bind(this);
		this._constrainPosition= this._constrainPosition.bind(this);
		this._element = E.div('zoomable-dragable');
		this._img = E.img('image');
		this._wrapper = E.div('wrapper');
		this._wrapper.appendChild(this._img);
		this._element.appendChild(this._wrapper);
		this._img.addEventListener('load', this._imgLoaded);
		
		this._frequencyLimitedCallbackZoom = new FrequencyLimitedCallback({frequencyHz:10});
		this._efficientMoveCycle = new EfficientMoveCycle({
			element: this._wrapper,
			preventDefault:true,
            onStart: this._handleDragStart,
            onMove: this._handleDragMove,
            onEnd:this._handleDragEnd
		});
		this._twoFingerTouch = new TwoFingerTouch({
			element: this._element,
            onMoveFinger1: this._onMoveFinger1,
            onMoveFinger2: this._onMoveFinger2,
			onStart:this._onTwoFingerStart,
			onEnd:this._onTwoFingerEnd
		});
		this._element.addEventListener('wheel', this._handleMouseWheelZoom);
		window.addEventListener('resize', this._handleWindowResize);
		PropertyBindingFactory.standard(this, model, propertyNameSrc, this._srcChanged);
		this._zoomBinding = PropertyBindingFactory.standard(this, model, propertyNameZoom, this._zoomChanged);
		this._positionBinding = PropertyBindingFactory.standard(this, model, propertyNamePosition, this._positionChanged);
	}
	get element(){
		return this._element;
	}
	_imgLoaded(){
		this._imgAspectRatio = this._img.naturalWidth/this._img.naturalHeight;
		this._naturalWidth = this._img.naturalWidth;
		this._naturalHeight = this._img.naturalHeight;
		this._updateWrapperSizeAndPosition();
	}
	_srcChanged(src){
		this._img.src = src;
	}
	_zoomChanged(){
		this._updateWrapperSizeAndPosition();
	}
	_positionChanged(p){
		this._updateWrapperSizeAndPosition();
	}
	_updateWrapperSizeAndPosition(){
		const widthAvailable = this._element.offsetWidth;
		const heightAvailable = this._element.offsetHeight;
		const aspectRatioAvailable = widthAvailable/heightAvailable;
		const imgAspectRatio = this._imgAspectRatio;
		const zoom = this._model.zoom;
		let widthForWrapper, heightForWrapper;
		let isOverflowing;
		if(imgAspectRatio > aspectRatioAvailable){
			const width = this._naturalWidth<widthAvailable?this._naturalWidth:widthAvailable;
			heightForWrapper = zoom*(width/imgAspectRatio);
			widthForWrapper = zoom * width;
			isOverflowing = widthForWrapper > widthAvailable;
		}
		else{
			const height = this._naturalHeight<widthAvailable?this._naturalHeight:heightAvailable;
			widthForWrapper = zoom*(height*imgAspectRatio);
			heightForWrapper = zoom * height;
			isOverflowing = heightForWrapper > heightAvailable;
		}
		let { position }= this._model;
		position = this._constrainPosition(position);
		if(!position||!isOverflowing){
			position = [0,0];
			setTimeout(()=>{
				this._model.position = [0, 0];
			}, 0);
		}
		this._setImgWidthHeightXY(widthForWrapper, heightForWrapper, position[0], position[1]);
		if(this._isOverflowing!==isOverflowing){
			this._isOverflowingChanged(isOverflowing);
		}
	}
	_constrainPosition(position){
			if(!position)return position;
			let [x, y] = position;
			const wrapperWidth = this._wrapper.offsetWidth;
			const wrapperHeight = this._wrapper.offsetHeight;
			const innerWidth = this._element.offsetWidth;
			const innerHeight = this._element.offsetHeight;
			if(wrapperWidth<=innerWidth){
				x = 0;
			}
			else{
				const maxX = (wrapperWidth - innerWidth)/2;
				const minX = -maxX;
				if(minX>=maxX){
					x=0;
				}
				else{
					if(x<minX){
						x=minX;
					}
					else if(x>maxX){
						x= maxX;
					}
				}
			}
			if(wrapperHeight<=innerHeight){
				y = 0;
			}
			else{
				const mayY = (wrapperHeight - innerHeight)/2;
				const minY = -mayY;
				if(minY>=mayY){
					y=0;
				}
				else{
					if(y<minY){
						y=minY;
					}
					else if(y>mayY){
						y= mayY;
					}
				}
			}
			return [x, y];
	}
	_handleMouseWheelZoom(e){
		e.preventDefault();
		const deltaY = e.deltaY;
		const newZoom = this._model.zoom -(deltaY*0.0016);
		this._model.zoom = newZoom;
		this._updateWrapperSizeAndPosition();
		return false;
	}
	_onTwoFingerStart(e){
		this._finger1Point = [e.touch1.clientX, e.touch1.clientY];
		this._finger2Point = [e.touch2.clientX, e.touch2.clientY];
		this._startDistanceTwoFingerTouch = this._calculateDistanceBetweenPoints(this._finger1Point, this._finger2Point );
		this._initialUnmultipliedZoomOnStartOfTwoFingerTouch = this._unmultipliedZoom;
		this._doingTwoFingerTouch=true;
	}
	_onMoveFinger1(touch, e){
		if(!this._doingTwoFingerTouch )return;
		this._finger1Point = [touch.clientX, touch.clientY];
		this._updateZoomFromTwoFingerTouch();
	}
	_onMoveFinger2(touch, e){
		if(!this._doingTwoFingerTouch )return;
		this._finger2Point = [touch.clientX, touch.clientY];
		this._updateZoomFromTwoFingerTouch();
	}
	_onTwoFingerEnd(){
		if(this._doingTwoFingerTouch)
			this._updateZoomFromTwoFingerTouch();
		this._doingTwoFingerTouch=false;
	}
	_updateZoomFromTwoFingerTouch(){
		this._frequencyLimitedCallbackZoom.trigger(()=>{
			const newDistance = this._calculateDistanceBetweenPoints(this._finger1Point, this._finger2Point );
			let newUnmultipliedZoom = this._initialUnmultipliedZoomOnStartOfTwoFingerTouch*newDistance/this._startDistanceTwoFingerTouch;
			this._model.zoom = newUnmultipliedZoom;
			this._updateWrapperSizeAndPosition();
		});
	}
	_handleDragStart(e, isTouchElseMouse){
		const wrapper = this._wrapper;
		const startPosition = this._model.position?this._model.position:[0,0];
		this._calculateMaxMinPosition(wrapper.offsetWidth, wrapper.offsetHeight);
		const screenZParent = isTouchElseMouse?e.touches[0]:e;
		this._startOffset = [startPosition[0]-screenZParent.screenX, startPosition[1]-screenZParent.screenY];
	}
	_handleDragMove(e, isTouchElseMouse){
		if(this._doingTwoFingerTouch )return;
		const screenZParent = isTouchElseMouse?e.touches[0]:e;
		let newLeft = screenZParent.screenX +this._startOffset[0];
		let newTop = screenZParent.screenY + this._startOffset[1];
		this._model.position = this._constrainPosition([newLeft, newTop]);
		this._updateWrapperSizeAndPosition();
	}
	_handleDragEnd(e){

	}
	_handleWindowResize(e){
		if(!this._model.visible)return;
		this._updateWrapperSizeAndPosition();
	}
	_calculateMaxMinPosition(widthImageWrapper, heightImageWrapper){
		const parentElement = this._element;
		const heightParentElement = parentElement.offsetHeight;
		const widthParentElement = parentElement.offsetWidth;
		let minY = heightParentElement-heightImageWrapper;
		if(minY>0)
			minY=minY/2;
		const maxY = minY>0?minY:0;
		let minX = widthParentElement-widthImageWrapper;
		if(minX>0)
			minX=minX/2;
		const maxX=minX>0?minX:0;
		this._maxPosition=[maxX, maxY];
		this._minPosition =[minX, minY];
	}
	_setImgWidthHeightXY(width, height, x, y){
		this._wrapper.style.width = `${width}px`;
		this._wrapper.style.height = `${height}px`;
		this._wrapper.style.top = `${y + ((this._element.offsetHeight - height)/2)}px`;
		this._wrapper.style.left = `${x + ((this._element.offsetWidth - width)/2)}px`;
	}
	_isOverflowingChanged(value){
		this._isOverflowing = value;
		_addElseRemoveClass(value, 'is-overflowing', this._element);
	}
	dispose(){
		this.myBindings.dispose();
	}
}