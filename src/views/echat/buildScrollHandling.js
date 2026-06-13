import ScrollType from '../../enums/ScrollType';
export default function buildScrollHandling({self, element, latestAtBottomElseTop}){
	const model = self._model,
		disposes = self._disposes;
	latestAtBottomElseTop=latestAtBottomElseTop?true:false;
	const _ableToScroll=()=>{
		return element.scrollHeight -  element.offsetHeight >10;
	};
	self._scrolling = ()=>{
		model.ableToScroll = _ableToScroll();
		if(self._scrollingBottomUp||model.busy)return;
		self._scrollHeightMinusScrollTop = element.scrollHeight -  element.scrollTop;
		if(latestAtBottomElseTop){
			if(element.scrollTop<=50){
				model.lazyLoad({goingUpElseDown:true});
			}
			model.isAtEnd = self._scrollHeightMinusScrollTop - element.offsetHeight<=4;
			if(model.isAtEnd &&!model.loadedToEnd){
				model.lazyLoad({goingUpElseDown:false});
			}
		}
		else{
			if(self._scrollHeightMinusScrollTop - element.offsetHeight<=50){
				model.lazyLoad({goingUpElseDown:true});
			}
			model.isAtEnd = element.scrollTop<=4;
			if(model.isAtEnd &&!model.loadedToEnd){
				model.lazyLoad({goingUpElseDown:false});
			}
		}
	};
	self._scrollIfNecessary = ({scrollType})=>
	{
		model.ableToScroll = _ableToScroll();
		self._scrollingBottomUp = true;
		try{
			switch(scrollType){
				case ScrollType.PinToStart:
					if(!latestAtBottomElseTop){
						element.scrollTop = element.scrollHeight - self._scrollHeightMinusScrollTop;
					}
					break;
				case ScrollType.PinToEnd:
					if(latestAtBottomElseTop){
						element.scrollTop = element.scrollHeight - self._scrollHeightMinusScrollTop;
					}
					break;
				case ScrollType.ToEnd:
					if(latestAtBottomElseTop){
						element.scrollTop = element.scrollHeight;
					}
					else
					{
						element.scrollTop = 0;
					}
					break;
				
			}
			self._scrollHeightMinusScrollTop = element.scrollHeight -  element.scrollTop;
		}
		finally{
			self._scrollingBottomUp = false;
			self.updateScrollbar();
		}
	};
	self._scrolling = self._scrolling.bind(self);
	self._scrollIfNecessary = self._scrollIfNecessary.bind(self);
	element.addEventListener("scroll", self._scrolling);
	disposes.push(()=> element.removeEventListener("scroll", self._scrolling));
	disposes.push(model.addEventListener('scrollIfNecessary', self._scrollIfNecessary));
};